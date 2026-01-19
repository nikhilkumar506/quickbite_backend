import pkg from "whatsapp-web.js";
const { Client, LocalAuth } = pkg;

import qrcode from "qrcode-terminal";

let client;
let isReady = false;

export const initWhatsApp = () => {
  client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
      headless: false, // ✅ for stability
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
      ],
    },
  });

  client.on("qr", (qr) => {
    console.log("✅ Scan this QR in WhatsApp:");
    qrcode.generate(qr, { small: true });
  });

  client.on("authenticated", () => {
    console.log("✅ WhatsApp authenticated!");
  });

  client.on("ready", () => {
    isReady = true;
    console.log("✅ WhatsApp Bot Ready!");
  });

  client.on("auth_failure", (msg) => {
    console.log("❌ WhatsApp auth failure:", msg);
  });

  client.on("disconnected", (reason) => {
    isReady = false;
    console.log("❌ WhatsApp disconnected:", reason);
  });

  client.initialize();
};

export const sendWhatsAppMessage = async (phone, message) => {
  try {
    if (!isReady) {
      console.log("❌ WhatsApp not ready yet.");
      return false;
    }

    // ✅ Number clean
    let number = phone.replace(/\D/g, "");
    if (number.startsWith("0")) number = number.slice(1);
    if (!number.startsWith("91")) number = "91" + number;

    const chatId = `${number}@c.us`;

    // ✅ FIX: patch "sendSeen" call which triggers markedUnread error
    const originalPage = client.pupPage;
    if (originalPage) {
      await originalPage.evaluate(() => {
        // override sendSeen function inside WhatsApp web injected script
        if (window.WWebJS && window.WWebJS.sendSeen) {
          window.WWebJS.sendSeen = async () => true;
        }
      });
    }

    await client.sendMessage(chatId, message);
    console.log("✅ WhatsApp message sent to:", chatId);

    return true;
  } catch (err) {
    console.log("❌ WhatsApp send error FULL:", err);
    return false;
  }
};
