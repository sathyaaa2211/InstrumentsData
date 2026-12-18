import { put } from "@vercel/blob";
import { getSql, initializeDatabase } from "@/lib/db";

function clean(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

const imageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export async function GET() {
  await initializeDatabase();
  const sql = getSql();
  const instruments = await sql`SELECT * FROM instruments ORDER BY created_at DESC, id DESC`;
  return Response.json(instruments);
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const personName = clean(formData.get("personName"));
  const instrumentName = clean(formData.get("instrumentName"));
  const partNumber = clean(formData.get("partNumber"));
  const serialNumber = clean(formData.get("serialNumber"));
  const photo = formData.get("photo");

  if (!personName || !instrumentName || !partNumber || !serialNumber) {
    return Response.json({ error: "Todos los campos de texto son obligatorios." }, { status: 400 });
  }
  if (personName.length > 120 || instrumentName.length > 160 || partNumber.length > 120 || serialNumber.length > 120) {
    return Response.json({ error: "Uno o más campos superan la longitud permitida." }, { status: 400 });
  }
  if (!(photo instanceof File) || photo.size === 0) {
    return Response.json({ error: "La fotografía es obligatoria." }, { status: 400 });
  }
  if (!imageTypes.has(photo.type)) {
    return Response.json({ error: "Usa una fotografía JPEG, PNG, WebP o GIF." }, { status: 400 });
  }
  if (photo.size > 5 * 1024 * 1024) {
    return Response.json({ error: "La fotografía no puede superar 5 MB." }, { status: 400 });
  }

  await initializeDatabase();
  const sql = getSql();
  const blob = await put(`instruments/${crypto.randomUUID()}`, photo, {
    access: "public",
  });

  const [instrument] = await sql`
    INSERT INTO instruments (person_name, instrument_name, part_number, serial_number, photo_url)
    VALUES (${personName}, ${instrumentName}, ${partNumber}, ${serialNumber}, ${blob.url})
    RETURNING *
  `;
  return Response.json(instrument, { status: 201 });
}
