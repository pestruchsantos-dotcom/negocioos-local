"use client";

import { useState } from "react";

type Sector = "Hostelería" | "Retail" | "Turismo / Alquiler" | "Clínica / Servicios";

const CHECKLIST_BASE: Record<Sector, string[]> = {
  "Hostelería": [
    "Revisión de flujos de caja diarios y conciliación TPV",
    "Checklist de licencias, horarios y terrazas municipales",
    "Control de márgenes por escandallo y compras a proveedores",
  ],
  "Retail": [
    "Inventario rotativo y detección de stock muerto",
    "Flujo de devoluciones, tickets y facturación simplificada",
    "Calendario de campañas y promociones locales",
  ],
  "Turismo / Alquiler": [
    "Registro de huéspedes y documentación operativa al día",
    "Separación de ingresos por temporada alta/baja",
    "Protocolo de incidencias y mantenimiento preventivo",
  ],
  "Clínica / Servicios": [
    "Agenda, ausencias (no-shows) y cobro por adelantado",
    "Revisión de consentimientos y protección de datos",
    "Seguimiento de recurrencia y presupuestos abiertos",
  ],
};

export default function HomePage() {
  const [sector, setSector] = useState<Sector>("Hostelería");
  const [facturacionMensual, setFacturacionMensual] = useState<number>(18000);
  const [planElegido, setPlanElegido] = useState<string>("Diagnóstico + Base");
  const [comercio, setComercio] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [aceptaPrivacidad, setAceptaPrivacidad] = useState<boolean>(false);
  const [enviado, setEnviado] = useState<boolean>(false);
  const [guardando, setGuardando] = useState<boolean>(false);
  const [errorEnvio, setErrorEnvio] = useState<string>("");

  const estimacionCuotaOrientativa = Math.max(
    149,
    Math.round((facturacionMensual * 0.015) / 10) * 10
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorEnvio("");

    if (!email.trim()) {
      setErrorEnvio("Indica un correo electrónico.");
      return;
    }

    if (!aceptaPrivacidad) {
      setErrorEnvio(
        "Debes aceptar la política de privacidad para enviar la solicitud."
      );
      return;
    }

    setGuardando(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          comercio,
          email,
          sector,
          plan: planElegido,
          cuotaOrientativa: estimacionCuotaOrientativa,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErrorEnvio(data.error || "Error al guardar la solicitud.");
        return;
      }

      setEnviado(true);
    } catch {
      setErrorEnvio("Error de red al enviar la solicitud.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-5xl px-6 py-12 space-y-12">
        <header className="space-y-4 border-b border-slate-800 pb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            Gandía &amp; Valencia · Servicio B2B + Herramienta Web
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            NegocioOS Local
          </h1>
          <p className="max-w-2xl text-lg text-slate-300">
            Sistema operativo y diagnóstico práctico para comercios locales: ordena
            procesos, detecta fugas de margen y prepara la coordinación con tu
            asesoría.
          </p>
        </header>

        <section className="grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-5">
            <h2 className="text-xl font-semibold">1. Simulador orientativo</h2>

            <div className="space-y-2">
              <label className="block text-sm text-slate-300">Sector del comercio</label>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(CHECKLIST_BASE) as Sector[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setSector(item)}
                    className={`rounded-lg border px-3 py-2 text-left text-sm transition ${
                      sector === item
                        ? "border-emerald-400 bg-emerald-500/15 text-white"
                        : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <label htmlFor="facturacion" className="text-slate-300">
                  Facturación mensual estimada
                </label>
                <span className="font-semibold text-emerald-300">
                  {facturacionMensual.toLocaleString("es-ES")} €
                </span>
              </div>
              <input
                id="facturacion"
                type="range"
                min={5000}
                max={120000}
                step={2500}
                value={facturacionMensual}
                onChange={(e) => setFacturacionMensual(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-1">
              <p className="text-xs uppercase tracking-wider text-slate-400">
                [SUPUESTO] Referencia de anclaje mensual
              </p>
              <p className="text-2xl font-bold text-white">
                ~{estimacionCuotaOrientativa} € / mes
              </p>
              <p className="text-xs text-slate-400">
                Cálculo ilustrativo para validar disposición a pago; no es tarifa
                cerrada ni presupuesto vinculante.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-5">
            <h2 className="text-xl font-semibold">
              2. Checklist inicial — {sector}
            </h2>
            <ul className="space-y-3 text-sm text-slate-200">
              {CHECKLIST_BASE[sector].map((punto) => (
                <li
                  key={punto}
                  className="flex items-start gap-3 rounded-lg border border-slate-800 bg-slate-950 p-3"
                >
                  <span className="mt-0.5 text-emerald-400">✓</span>
                  <span>{punto}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-slate-400">
              Nota: información orientativa de gestión y organización. No constituye
              asesoramiento fiscal, laboral o jurídico vinculante.
            </p>
          </div>
        </section>

        <section className="grid gap-8 md:grid-cols-3">
          {[
            {
              nombre: "Auditoría Exprés",
              desc: "Revisión de puntos ciegos operativos y mapa de prioridades en 7 días.",
            },
            {
              nombre: "Diagnóstico + Base",
              desc: "Implantación de cuadros de control, plantillas y rutina mensual.",
            },
            {
              nombre: "Acompañamiento Local",
              desc: "Seguimiento recurrente y coordinación con gestorías/proveedores.",
            },
          ].map((plan) => (
            <div
              key={plan.nombre}
              onClick={() => setPlanElegido(plan.nombre)}
              className={`cursor-pointer rounded-2xl border p-6 transition ${
                planElegido === plan.nombre
                  ? "border-emerald-400 bg-emerald-500/10"
                  : "border-slate-800 bg-slate-900/50 hover:border-slate-700"
              }`}
            >
              <h3 className="text-lg font-semibold">{plan.nombre}</h3>
              <p className="mt-2 text-sm text-slate-300">{plan.desc}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <h2 className="text-xl font-semibold">Solicitar diagnóstico inicial</h2>
          <p className="mt-1 text-sm text-slate-300">
            Plan seleccionado: <strong className="text-emerald-300">{planElegido}</strong>
          </p>

          {enviado ? (
            <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200">
              Solicitud guardada para <strong>{comercio || "tu comercio"}</strong>{" "}
              ({sector}). Ya figura en el CSV de pruebas.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 grid gap-4 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Nombre del comercio"
                value={comercio}
                onChange={(e) => setComercio(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="email"
                required
                placeholder="tu@comercio.es"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <button
                type="submit"
                disabled={guardando}
                className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
              >
                {guardando ? "Guardando..." : "Reservar revisión"}
              </button>

              <label className="sm:col-span-3 flex items-start gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={aceptaPrivacidad}
                  onChange={(e) => setAceptaPrivacidad(e.target.checked)}
                  className="mt-0.5 accent-emerald-400"
                />
                <span>
                  Acepto que mis datos se utilicen únicamente para gestionar esta
                  solicitud de diagnóstico inicial (uso orientativo; no constituye
                  asesoramiento fiscal, laboral o legal vinculante).
                </span>
              </label>
            </form>
          )}

          {errorEnvio && (
            <p className="mt-3 text-sm text-rose-400">{errorEnvio}</p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-400">
            <a href="/api/leads" className="underline hover:text-emerald-300">
              Descargar leads (CSV)
            </a>
            <span>
              Se guardan en <code>data/leads.csv</code> (no subir este archivo a un repo público).
            </span>
          </div>
        </section>
      </div>
    </main>
  );
}