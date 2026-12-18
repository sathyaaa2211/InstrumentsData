"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type Instrument = {
  id: number;
  person_name: string;
  instrument_name: string;
  part_number: string;
  serial_number: string;
  photo_url: string;
};

const emptyForm = {
  personName: "",
  instrumentName: "",
  partNumber: "",
  serialNumber: "",
};

export default function Home() {
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [listLoading, setListLoading] = useState(true);
  const formRef = useRef<HTMLFormElement>(null);

  async function load() {
    try {
      const response = await fetch("/api/instruments", { cache: "no-store" });
      if (!response.ok) throw new Error("No se pudo cargar el inventario.");
      setInstruments(await response.json());
    } catch {
      setMessage("No se pudo cargar el inventario. Verifica la conexión y vuelve a intentar.");
    } finally {
      setListLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/instruments", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("No se pudo cargar el inventario.");
        return response.json();
      })
      .then((data: Instrument[]) => {
        if (active) setInstruments(data);
      })
      .catch(() => {
        if (active) setMessage("No se pudo cargar el inventario. Verifica la conexión y vuelve a intentar.");
      })
      .finally(() => {
        if (active) setListLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const formElement = event.currentTarget;
    const data = new FormData(formElement);
    try {
      const response = await fetch(editing ? `/api/instruments/${editing}` : "/api/instruments", {
        method: editing ? "PATCH" : "POST",
        body: data,
      });

      if (!response.ok) {
        const result = await response.json();
        setMessage(result.error || "No se pudo guardar el registro.");
      } else {
        setForm(emptyForm);
        setEditing(null);
        formElement.reset();
        setMessage("Registro guardado correctamente.");
        await load();
      }
    } catch {
      setMessage("No se pudo guardar el registro. Verifica la conexión y vuelve a intentar.");
    } finally {
      setLoading(false);
    }
  }

  function editInstrument(instrument: Instrument) {
    setEditing(instrument.id);
    setForm({
      personName: instrument.person_name,
      instrumentName: instrument.instrument_name,
      partNumber: instrument.part_number,
      serialNumber: instrument.serial_number,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remove(id: number) {
    if (!window.confirm("¿Eliminar este instrumento?")) return;
    setMessage("");
    try {
      const response = await fetch(`/api/instruments/${id}`, { method: "DELETE" });
      if (!response.ok) {
        const result = await response.json();
        setMessage(result.error || "No se pudo eliminar el registro.");
        return;
      }
      setMessage("Registro eliminado correctamente.");
      await load();
    } catch {
      setMessage("No se pudo eliminar el registro. Verifica la conexión y vuelve a intentar.");
    }
  }

  return (
    <main className="min-h-screen px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-xl text-white">✈</div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-blue-600">Inventario</p>
            <h1 className="text-2xl font-bold text-slate-900">Instrumentos aeronáuticos</h1>
          </div>
        </header>

        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="mb-5 text-lg font-semibold text-slate-900">
            {editing ? "Editar instrumento" : "Nuevo instrumento"}
          </h2>
          <form ref={formRef} onSubmit={submit} className="grid gap-4 md:grid-cols-2">
            <label className="field">Nombre de la persona
              <input name="personName" maxLength={120} required value={form.personName} onChange={(e) => setForm({ ...form, personName: e.target.value })} placeholder="Ej. Carlos Méndez" />
            </label>
            <label className="field">Nombre del instrumento
              <input name="instrumentName" maxLength={160} required value={form.instrumentName} onChange={(e) => setForm({ ...form, instrumentName: e.target.value })} placeholder="Ej. Altímetro" />
            </label>
            <label className="field">Número de parte
              <input name="partNumber" maxLength={120} required value={form.partNumber} onChange={(e) => setForm({ ...form, partNumber: e.target.value })} placeholder="Ej. PN-12345" />
            </label>
            <label className="field">Número de serie
              <input name="serialNumber" maxLength={120} required value={form.serialNumber} onChange={(e) => setForm({ ...form, serialNumber: e.target.value })} placeholder="Ej. SN-98765" />
            </label>
            <label className="field md:col-span-2">{editing ? "Cambiar fotografía (opcional)" : "Fotografía"}
              <input name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/gif" required={!editing} className="file-input" />
              <span className="text-xs font-normal text-slate-500">JPEG, PNG, WebP o GIF. Máximo 5 MB.</span>
            </label>
            {editing && (
              <div className="md:col-span-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={instruments.find((item) => item.id === editing)?.photo_url} alt="Fotografía actual" className="h-28 w-40 rounded-xl object-cover" />
              </div>
            )}
            <div className="flex items-center gap-3 md:col-span-2">
              <button disabled={loading} className="primary-button" type="submit">
                {loading ? "Guardando…" : editing ? "Actualizar" : "Agregar instrumento"}
              </button>
              {editing && <button type="button" className="secondary-button" onClick={() => { setEditing(null); setForm(emptyForm); formRef.current?.reset(); }}>Cancelar</button>}
            </div>
            {message && <p className="text-sm font-medium text-blue-700 md:col-span-2">{message}</p>}
          </form>
        </section>

        <section>
          <div className="mb-4 flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Registros</p>
              <h2 className="text-xl font-bold text-slate-900">Inventario actual</h2>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600">{instruments.length}</span>
          </div>

          {listLoading ? (
            <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center text-slate-500" role="status">Cargando inventario…</div>
          ) : instruments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 py-16 text-center text-slate-500">Aún no hay instrumentos registrados.</div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {instruments.map((instrument) => (
                <article key={instrument.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={instrument.photo_url} alt={instrument.instrument_name} className="h-48 w-full object-cover" />
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-slate-900">{instrument.instrument_name}</h3>
                    <dl className="mt-3 space-y-1 text-sm">
                      <div className="flex justify-between gap-3"><dt className="text-slate-500">Persona</dt><dd className="font-medium text-slate-800">{instrument.person_name}</dd></div>
                      <div className="flex justify-between gap-3"><dt className="text-slate-500">Parte</dt><dd className="font-medium text-slate-800">{instrument.part_number}</dd></div>
                      <div className="flex justify-between gap-3"><dt className="text-slate-500">Serie</dt><dd className="font-medium text-slate-800">{instrument.serial_number}</dd></div>
                    </dl>
                    <div className="mt-5 flex gap-2">
                      <button className="secondary-button flex-1" onClick={() => editInstrument(instrument)}>Editar</button>
                      <button className="danger-button flex-1" onClick={() => remove(instrument.id)}>Eliminar</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
