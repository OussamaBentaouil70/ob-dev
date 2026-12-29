import nodemailer from "nodemailer";
import tls from "node:tls";

const DEFAULT_ADMIN_EMAIL = "oussama.bentaouil.ob@gmail.com";
const GMAIL_SMTP_HOST = "smtp.gmail.com";
const GMAIL_SMTP_PORT = 465;

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validate(payload) {
  const name = clean(payload.name);
  const email = clean(payload.email);
  const subject = clean(payload.subject);
  const message = clean(payload.message);

  if (name.length < 2 || name.length > 120) {
    return { error: "Please enter a valid full name." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) {
    return { error: "Please enter a valid email address." };
  }
  if (subject.length < 5 || subject.length > 200) {
    return { error: "Please enter a subject of at least 5 characters." };
  }
  if (message.length < 10 || message.length > 5000) {
    return { error: "Please enter a message of at least 10 characters." };
  }

  return { name, email, subject, message };
}

function createTransporter(env) {
  const user = env.GMAIL_USER || DEFAULT_ADMIN_EMAIL;
  const pass = env.GMAIL_APP_PASSWORD;

  if (!pass) {
    throw new Error("GMAIL_APP_PASSWORD is not configured.");
  }

  return nodemailer.createTransport({
    host: GMAIL_SMTP_HOST,
    port: GMAIL_SMTP_PORT,
    secure: true,
    requireTLS: true,
    family: 4,
    auth: { user, pass },
    tls: { rejectUnauthorized: true },
    getSocket(_options, callback) {
      const socket = tls.connect({
        host: GMAIL_SMTP_HOST,
        port: GMAIL_SMTP_PORT,
        servername: GMAIL_SMTP_HOST,
        rejectUnauthorized: true,
      });
      socket.once("secureConnect", () =>
        callback(null, { connection: socket, secured: true })
      );
      socket.once("error", (error) => callback(error, false));
    },
  });
}

function adminEmailContent({ name, email, subject, message }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

  const text = [
    "New project inquiry from the OB-dev website",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Subject: ${subject}`,
    "",
    "Message:",
    message,
  ].join("\n");

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#111;">
      <h2 style="margin:0 0 16px;">New project inquiry</h2>
      <p><strong>Name:</strong> ${safeName}</p>
      <p><strong>Email:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
      <p><strong>Subject:</strong> ${safeSubject}</p>
      <hr style="border:none;border-top:1px solid #e5e5e5;margin:20px 0;" />
      <p style="white-space:pre-wrap;">${safeMessage}</p>
    </div>
  `;

  return { text, html };
}

function clientEmailContent({ name, email, subject, message }) {
  const safeName = escapeHtml(name);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

  const text = [
    `Hi ${name},`,
    "",
    "Thank you for reaching out to OB-dev. We have received your message and our team will get back to you shortly.",
    "",
    "Here is a copy of your request:",
    `Subject: ${subject}`,
    "",
    message,
    "",
    "Best regards,",
    "The OB-dev Team",
  ].join("\n");

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#111;">
      <h2 style="margin:0 0 16px;">Thank you for contacting OB-dev</h2>
      <p>Hi ${safeName},</p>
      <p>Thank you for reaching out to OB-dev. We have received your message and our team will get back to you shortly.</p>
      <p><strong>Your request:</strong></p>
      <p><strong>Subject:</strong> ${safeSubject}</p>
      <blockquote style="margin:0;padding:12px 16px;background:#f6f6f6;border-left:3px solid #111;">
        ${safeMessage}
      </blockquote>
      <p>We will reply to ${escapeHtml(email)}.</p>
      <p>Best regards,<br />The OB-dev Team</p>
    </div>
  `;

  return { text, html };
}

export async function onRequestPost({ request, env }) {
  try {
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return jsonResponse({ error: "Unsupported content type." }, 415);
    }

    const payload = await request.json().catch(() => null);
    if (!payload || typeof payload !== "object") {
      return jsonResponse({ error: "Invalid request body." }, 400);
    }

    // Honeypot field: silently accept bot submissions without sending email.
    if (clean(payload.website)) {
      return jsonResponse({ ok: true });
    }

    const parsed = validate(payload);
    if (parsed.error) {
      return jsonResponse({ error: parsed.error }, 400);
    }

    const { name, email, subject, message } = parsed;
    const sender = env.GMAIL_USER || DEFAULT_ADMIN_EMAIL;
    const adminEmail = env.ADMIN_EMAIL || sender;
    const transporter = createTransporter(env);

    const adminContent = adminEmailContent({ name, email, subject, message });
    const clientContent = clientEmailContent({ name, email, subject, message });

    await Promise.all([
      transporter.sendMail({
        from: { name: "OB-dev Website", address: sender },
        to: adminEmail,
        replyTo: { name, address: email },
        subject: `New project inquiry: ${subject}`,
        text: adminContent.text,
        html: adminContent.html,
      }),
      transporter.sendMail({
        from: { name: "OB-dev", address: sender },
        to: email,
        replyTo: adminEmail,
        subject: "Thank you for contacting OB-dev",
        text: clientContent.text,
        html: clientContent.html,
      }),
    ]);

    return jsonResponse({ ok: true });
  } catch (error) {
    console.error("Contact form error:", error);
    return jsonResponse(
      { error: "Unable to send your message right now. Please try again later." },
      500
    );
  }
}
