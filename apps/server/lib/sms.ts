/**
 * SMS Provider — supports Twilio and Bangladesh local providers
 * Set SMS_PROVIDER in .env to switch providers
 */

export async function sendSms(to: string, message: string): Promise<void> {
  const provider = process.env.SMS_PROVIDER || "twilio";

  switch (provider) {
    case "twilio":
      return sendViaTwilio(to, message);
    case "ssl_wireless":
      return sendViaSSLWireless(to, message);
    case "console":
    default:
      // Development fallback — just log to console
      console.log(`[VerIDen SMS] To: ${to}\nMessage: ${message}`);
      return;
  }
}

async function sendViaTwilio(to: string, message: string): Promise<void> {
  const { TWILIO_SID, TWILIO_TOKEN, TWILIO_PHONE } = process.env;

  if (!TWILIO_SID || !TWILIO_TOKEN || !TWILIO_PHONE) {
    console.warn("[VerIDen] Twilio credentials missing. SMS not sent. Set SMS_PROVIDER=console for dev.");
    return;
  }

  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_SID}/Messages.json`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${TWILIO_SID}:${TWILIO_TOKEN}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ To: to, From: TWILIO_PHONE, Body: message }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Twilio error: ${error}`);
  }
}

// Bangladesh — SSL Wireless
async function sendViaSSLWireless(to: string, message: string): Promise<void> {
  const { SSL_USER, SSL_PASS, SSL_SID } = process.env;

  if (!SSL_USER || !SSL_PASS) {
    throw new Error("SSL Wireless credentials missing");
  }

  await fetch("https://rocketsmsbd.com/api/v3/send-sms", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: SSL_USER,
      api_secret: SSL_PASS,
      sid: SSL_SID,
      msisdn: to,
      sms: message,
    }),
  });
}
