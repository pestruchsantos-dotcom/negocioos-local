import { NextResponse } from "next/server";
import { Pool } from "pg";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const globalForPg = globalThis as unknown as {
  pgPool?: Pool;
};

function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Falta DATABASE_URL en el entorno.");
  }

  if (!globalForPg.pgPool) {
    globalForPg.pgPool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
    });
  }

  return globalForPg.pgPool;
}

function escapeCsv(value: unknown): string {
  const str = value == null ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const key =
    searchParams.get("key") ?? request.headers.get("x-admin-key") ?? "";
  const adminKey = process.env.ADMIN_KEY;

  if (!adminKey || key !== adminKey) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const pool = getPool();
    const { rows } = await pool.query(
      `SELECT id, created_at, comercio, email, sector, plan, cuota_orientativa_eur
       FROM public.leads
       ORDER BY created_at DESC`
    );

    const headers = [
      "id",
      "created_at",
      "comercio",
      "email",
      "sector",
      "plan",
      "cuota_orientativa_eur",
    ];

    const lines = [
      headers.join(","),
      ...rows.map((r) =>
        headers.map((h) => escapeCsv(r[h])).join(",")
      ),
    ];

    const csv = "\uFEFF" + lines.join("\n");

    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="negocioos-leads.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Error exportando leads:", err);
    return NextResponse.json(
      { error: "No se pudo exportar el CSV." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body?.email ?? "").trim();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Introduce un correo válido." },
        { status: 400 }
      );
    }

    const pool = getPool();
    const cuotaRaw = body?.cuotaOrientativa;
    const cuotaNum =
      cuotaRaw === "" || cuotaRaw === null || cuotaRaw === undefined
        ? null
        : Number(cuotaRaw);

    await pool.query(
      `INSERT INTO public.leads (comercio, email, sector, plan, cuota_orientativa_eur)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        String(body?.comercio ?? "").trim(),
        email,
        String(body?.sector ?? "").trim(),
        String(body?.plan ?? "").trim(),
        Number.isFinite(cuotaNum) ? cuotaNum : null,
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