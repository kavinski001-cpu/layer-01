
import express from "express";

const app = express();
app.use(express.json());

// Allow the Player frontend to contact this Backend.
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

const BOT_TOKEN = process.env.BOT_TOKEN;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || "";
const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY || "";

const CREATOR_USERNAME = (process.env.CREATOR_USERNAME || "serpentlover").replace(/^@/, "");
const CHANNEL_URL = process.env.CHANNEL_URL || "https://t.me/layer01musicplayer";
const WEBAPP_URL = process.env.WEBAPP_URL || "";

if (!BOT_TOKEN) {
  console.error("Missing BOT_TOKEN environment variable.");
  process.exit(1);
}

const api = `https://api.telegram.org/bot${BOT_TOKEN}`;

async function telegram(method, body) {
  const response = await fetch(`${api}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });

  const data = await response.json();

  if (!data.ok) {
    console.error(`Telegram ${method} failed:`, data.description);
  }

  return data;
}

// YouTube search endpoint
app.get("/api/search", async (req, res) => {
  const query = String(req.query.q || "").trim();

  if (!query) {
    return res.status(400).json({
      error: "Search query is required."
    });
  }

  if (query.length > 200) {
    return res.status(400).json({
      error: "Search query is too long."
    });
  }

  if (!YOUTUBE_API_KEY) {
    return res.status(503).json({
      error: "YouTube API is not configured on the server."
    });
  }

  try {
    const params = new URLSearchParams({
      part: "snippet",
      type: "video",
      maxResults: "10",
      q: query,
      key: YOUTUBE_API_KEY
    });

    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/search?${params}`
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("YouTube API error:", data.error?.code || response.status);

      return res.status(502).json({
        error: "YouTube search failed."
      });
    }

    const results = (data.items || [])
      .filter(item => item.id?.videoId)
      .map(item => ({
        videoId: item.id.videoId,
        title: item.snippet?.title || "",
        channelTitle: item.snippet?.channelTitle || "",
        thumbnail:
          item.snippet?.thumbnails?.high?.url ||
          item.snippet?.thumbnails?.medium?.url ||
          item.snippet?.thumbnails?.default?.url ||
          ""
      }));

    return res.json({ results });

  } catch (error) {
    console.error("Search request failed:", error.message);

    return res.status(500).json({
      error: "Internal search error."
    });
  }
});

function welcomeText() {
  return [
    "<b>LAYER_01 // PERSONAL MUSIC TERMINAL</b>",
    "",
    "welcome to the wired.",
    "search for sounds. get lost in them.",
    "",
    "<b>COMMANDS</b>",
    "/start — welcome screen",
    "/help — command list",
    "/links — creator & project links",
    "/apikey — API key information",
    "",
    "<code>[ SYSTEM ONLINE ]</code>"
  ].join("\n");
}

async function handleMessage(message) {
  const chatId = message.chat?.id;
  const text = (message.text || "").trim();

  if (!chatId || !text.startsWith("/")) return;

  const command = text.split(/\s+/)[0].split("@")[0].toLowerCase();

  if (command === "/start") {
    const reply_markup = WEBAPP_URL ? {
      inline_keyboard: [[{
        text: "OPEN LAYER_01",
        web_app: { url: WEBAPP_URL }
      }]]
    } : undefined;

    return telegram("sendMessage", {
      chat_id: chatId,
      text: welcomeText(),
      parse_mode: "HTML",
      ...(reply_markup ? { reply_markup } : {})
    });
  }

  if (command === "/help") {
    return telegram("sendMessage", {
      chat_id: chatId,
      text: [
        "<b>LAYER_01 // COMMAND INDEX</b>",
        "",
        "/start — open the terminal",
        "/help — show this command list",
        "/links — creator and project links",
        "/apikey — YouTube API information",
        "",
        "<code>[ END OF INDEX ]</code>"
      ].join("\n"),
      parse_mode: "HTML"
    });
  }

  if (command === "/links") {
    return telegram("sendMessage", {
      chat_id: chatId,
      text: [
        "<b>LAYER_01 // LINKS</b>",
        "",
        "PROJECT CHANNEL",
        `<a href="${CHANNEL_URL}">@layer01musicplayer</a>`,
        "",
        "CREATOR",
        `<a href="https://t.me/${CREATOR_USERNAME}">@${CREATOR_USERNAME}</a>`,
        "",
        "<code>[ END OF TRANSMISSION ]</code>"
      ].join("\n"),
      parse_mode: "HTML",
      disable_web_page_preview: true
    });
  }

  if (command === "/apikey") {
    return telegram("sendMessage", {
      chat_id: chatId,
      text: [
        "<b>LAYER_01 // API INFO</b>",
        "",
        "Listeners do NOT need their own Google or YouTube API key.",
        "The project owner configures one key for the app on the server.",
        "",
        "If you are the owner and need to create or replace it:",
        "1. Open Google Cloud Console.",
        "2. Select project LAYER_01.",
        "3. Enable YouTube Data API v3.",
        "4. Open APIs & Services → Credentials.",
        "5. Create an API key and restrict it to YouTube Data API v3.",
        "6. Store it privately in the server environment as YOUTUBE_API_KEY.",
        "",
        "Never post API keys in chats or public repositories.",
        "<code>[ KEY ACCESS: OWNER ONLY ]</code>"
      ].join("\n"),
      parse_mode: "HTML",
      disable_web_page_preview: true
    });
  }
}

app.get("/", (_req, res) => {
  res.status(200).send("LAYER_01 bot backend online");
});

app.post("/telegram-webhook", async (req, res) => {
  if (WEBHOOK_SECRET) {
    const supplied = req.get("x-telegram-bot-api-secret-token");

    if (supplied !== WEBHOOK_SECRET) {
      return res.sendStatus(401);
    }
  }

  res.sendStatus(200);

  try {
    await handleMessage(req.body?.message);
  } catch (error) {
    console.error("Update handling error:", error);
  }
});

const port = Number(process.env.PORT || 3000);

app.listen(port, async () => {
  console.log(`LAYER_01 bot backend listening on ${port}`);

  const publicUrl = process.env.RENDER_EXTERNAL_URL;

  if (publicUrl) {
    const webhookUrl = `${publicUrl}/telegram-webhook`;

    await telegram("setWebhook", {
      url: webhookUrl,
      ...(WEBHOOK_SECRET ? { secret_token: WEBHOOK_SECRET } : {}),
      allowed_updates: ["message"]
    });

    console.log("Telegram webhook configured.");
  } else {
    console.warn("RENDER_EXTERNAL_URL not found; configure webhook after deployment.");
  }
});
