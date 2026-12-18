import { del, put } from "@vercel/blob";
import { getSql, initializeDatabase } from "@/lib/db";

function clean(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

const imageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^\d+$/.test(id)) {
    return Response.json({ error: "Identificador inválido." }, { status: 400 });
  }
  await initializeDatabase();
  const sql = getSql();
  const existing = await sql`SELECT photo_url FROM instruments WHERE id = ${Number(id)}`;
  if (existing.length === 0) {
    return Response.json({ error: "Instrumento no encontrado." }, { status: 404 });
  }
  await sql`DELETE FROM instruments WHERE id = ${Number(id)}`;
  try {
    await del(existing[0].photo_url);
  } catch (error) {
    console.error("No se pudo eliminar la fotografía del Blob:", error);
  }
  return new Response(null, { status: 204 });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^\d+$/.test(id)) {
    return Response.json({ error: "Identificador inválido." }, { status: 400 });
  }
  const formData = await request.formData();
  const personName = clean(formData.get("personName"));
  const instrumentName = clean(formData.get("instrumentName"));
  const partNumber = clean(formData.get("partNumber"));
  const serialNumber = clean(formData.get("serialNumber"));
  const photo = formData.get("photo");

  if (!personName || !instrumentName || !partNumber || !serialNumber) {
    return Response.json({ error: "Todos los campos son obligatorios." }, { status: 400 });
  }
  if (personName.length > 120 || instrumentName.length > 160 || partNumber.length > 120 || serialNumber.length > 120) {
    return Response.json({ error: "Uno o más campos superan la longitud permitida." }, { status: 400 });
  }
  if (photo !== null && (!(photo instanceof File) || (photo.size > 0 && !imageTypes.has(photo.type)))) {
    return Response.json({ error: "Usa una fotografía JPEG, PNG, WebP o GIF válida." }, { status: 400 });
  }
  if (photo instanceof File && photo.size > 5 * 1024 * 1024) {
    return Response.json({ error: "La fotografía no puede superar 5 MB." }, { status: 400 });
  }

  await initializeDatabase();
  const sql = getSql();
  const existing = await sql`SELECT photo_url FROM instruments WHERE id = ${Number(id)}`;
  if (existing.length === 0) {
    return Response.json({ error: "Instrumento no encontrado." }, { status: 404 });
  }

  let photoUrl = existing[0].photo_url;
  if (photo instanceof File) {
    const blob = await put(`instruments/${crypto.randomUUID()}`, photo, { access: "public" });
    photoUrl = blob.url;
  }

  const [instrument] = await sql`
    UPDATE instruments
    SET person_name = ${personName}, instrument_name = ${instrumentName},
        part_number = ${partNumber}, serial_number = ${serialNumber}, photo_url = ${photoUrl}
    WHERE id = ${Number(id)}
    RETURNING *
  `;
  if (photo instanceof File) {
    try {
      await del(existing[0].photo_url);
    } catch (error) {
      console.error("No se pudo eliminar la fotografía reemplazada del Blob:", error);
    }
  }
  return Response.json(instrument);
}
