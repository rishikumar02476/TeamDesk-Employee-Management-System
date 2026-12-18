"use strict";

function configured() {
  const env = process.env;
  const api = env.NODE_ENV === "production" || Boolean(env.BREVO_API_KEY);
  return Boolean(env.MAIL_USER && (api ? env.BREVO_API_KEY : env.MAIL_PASS));
}

async function sendMail(message) {
  if (!configured()) throw new Error("Email not configured");
  const { MAIL_USER, MAIL_PASS, BREVO_API_KEY } = process.env;
  if (!BREVO_API_KEY) {
    const transport = require("nodemailer").createTransport({
      service: "gmail",
      auth: {user: MAIL_USER, pass: MAIL_PASS.replace(/\s/g, "")},
      connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000
    });
    return transport.sendMail(message);
  }

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
    headers: {
      "api-key": BREVO_API_KEY,
      "content-type": "application/json",
      "accept": "application/json"
    },
    body: JSON.stringify({
      sender: {name: "TeamDesk HR", email: MAIL_USER},
      to: [{email: message.to}],
      subject: message.subject,
      textContent: message.text,
      ...(message.html ? {htmlContent: message.html} : {})
    })
  });
  if (!response.ok) {
    console.error("Mail provider status", response.status);
    throw new Error("Email delivery failed");
  }
  return response.json();
}

module.exports = { configured, sendMail };
