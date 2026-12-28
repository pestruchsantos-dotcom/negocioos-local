import { NextResponse } from "next/server";
import { Pool } from "pg";

const HEADER = "fecha_iso,comercio,email,sector,plan,cuota_orientativa_eur\n";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : undefined,
});

function escapeCsv(value: unknown): string {
  const str = String(value ?? "").replace(/"/g, '""');
  return `"${str}"`;
}

export async function POST(request: Request) {
  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Falta DATABASE_URL en .env.local." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const email = String(body.email ?? "").trim();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Introduce un correo válido." },
        { status: 400 }
      );
    }

    await pool.query(
      `INSERT INTO public.leads (comercio, email, sector, plan, cuota_orientativa_eur)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        String(body.comercio ?? ""),
        email,
        String(body.sector ?? ""),
        String(body.plan ?? ""),
        Number(body.cuotaOrientativa) || null,
      ]
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Error guardando lead en BD:", err);
    return NextResponse.json(
      { error: "No se pudo guardar la solicitud." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const { rows } = await pool.query(
      `SELECT created_at, comercio, email, sector, plan, cuota_orientativa_eur
       FROM public.leads
       ORDER BY created_at DESC`
    );

    const lines = rows.map((r) =>
      [
        escapeCsv(new Date(r.created_at).toISOString()),
        escapeCsv(r.comercio),
        escapeCsv(r.email),
        escapeCsv(r.sector),
        escapeCsv(r.plan),
        escapeCsv(r.cuota_orientativa_eur ?? ""),
      ].join(",")
    );

    const content = HEADER + lines.join("\n") + (lines.length ? "\n" : "");

    return new NextResponse(content, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="negocioos-leads.csv"',
      },
    });
  } catch (err) {
    console.error("Error leyendo leads de BD:", err);
    return new NextResponse(HEADER, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="negocioos-leads.csv"',
      },
    });
  }
}