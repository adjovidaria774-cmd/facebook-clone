import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      to?: string;
      code?: string;
      firstName?: string;
    };

    const to = body.to?.trim() ?? "";
    const code = body.code?.trim() ?? "";
    const firstName = body.firstName?.trim() || "utilisateur";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      return NextResponse.json(
        { ok: false, error: "Adresse e-mail invalide." },
        { status: 400 }
      );
    }

    if (!/^\d{5}$/.test(code)) {
      return NextResponse.json(
        { ok: false, error: "Code de confirmation invalide." },
        { status: 400 }
      );
    }

    const user = process.env.SMTP_USER?.trim();
    const pass = process.env.SMTP_PASS?.trim();

    if (!user || !pass) {
      return NextResponse.json(
        {
          ok: false,
          configured: false,
          error:
            "L’envoi d’e-mail n’est pas configuré. Crée un fichier .env.local avec SMTP_USER et SMTP_PASS (mot de passe d’application), puis redémarre le serveur.",
        },
        { status: 503 }
      );
    }

    const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
    const port = Number(process.env.SMTP_PORT || "465");
    const secure = process.env.SMTP_SECURE
      ? process.env.SMTP_SECURE === "true"
      : port === 465;
    const from = process.env.SMTP_FROM?.trim() || `Facebook <${user}>`;

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });

    const safeName = escapeHtml(firstName);
    const origin = request.headers.get("origin") || new URL(request.url).origin;
    const confirmUrl = `${origin}/confirmation?code=${encodeURIComponent(code)}`;

    await transporter.sendMail({
      from,
      to,
      subject: `${code} est votre code de confirmation Facebook`,
      text: [
        `Bonjour ${firstName},`,
        "",
        "Pour confirmer votre compte, entrez le code à 5 chiffres suivant :",
        "",
        `    ${code}`,
        "",
        `Ou confirmez directement via ce lien : ${confirmUrl}`,
        "",
        "Si vous n’avez pas créé de compte, vous pouvez ignorer cet e-mail.",
      ].join("\n"),
      html: `
        <div style="font-family: Arial, Helvetica, sans-serif; color: #1C1E21; max-width: 520px; margin: 0 auto; padding: 24px;">
          <div style="font-size: 24px; font-weight: 700; color: #0866FF; margin-bottom: 16px;">facebook</div>
          <p style="font-size: 15px; line-height: 1.5; margin: 0 0 12px;">Bonjour ${safeName},</p>
          <p style="font-size: 15px; line-height: 1.5; margin: 0 0 20px;">
            Pour confirmer votre compte, entrez le code à 5 chiffres suivant sur la page de confirmation :
          </p>
          <div style="background: #F0F2F5; border: 1px solid #DADDE1; border-radius: 10px; padding: 16px; text-align: center; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #1C1E21; margin-bottom: 20px;">
            ${code}
          </div>
          <div style="margin-bottom: 20px;">
            <a href="${confirmUrl}" style="display: inline-block; background: #0064E0; color: #FFFFFF; text-decoration: none; font-size: 14px; font-weight: 600; padding: 11px 22px; border-radius: 999px;">
              Confirmer votre compte
            </a>
          </div>
          <p style="font-size: 13px; line-height: 1.5; color: #65676B; margin: 0;">
            Si vous n’avez pas demandé ce code, vous pouvez ignorer cet e-mail.
          </p>
        </div>
      `,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[API confirmation/send] Erreur SMTP :", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          "Échec de l’envoi de l’e-mail. Vérifie SMTP_USER, SMTP_PASS et ta connexion Internet.",
      },
      { status: 500 }
    );
  }
}
