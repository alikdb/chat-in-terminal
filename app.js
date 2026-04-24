const fs = require("fs");
const readline = require("readline");
const { google } = require("googleapis");
const chalk = require("chalk");

const SCOPES = ["https://www.googleapis.com/auth/youtube.force-ssl"];
const TOKEN_PATH = "token.json";

async function authenticate() {
  const content = fs.readFileSync("client_secrets.json");
  const credentials = JSON.parse(content);
  const { client_secret, client_id, redirect_uris } =
    credentials.installed || credentials.web;
  const oAuth2Client = new google.auth.OAuth2(
    client_id,
    client_secret,
    redirect_uris[0],
  );

  if (fs.existsSync(TOKEN_PATH)) {
    const token = fs.readFileSync(TOKEN_PATH);
    oAuth2Client.setCredentials(JSON.parse(token));
    return oAuth2Client;
  }
  return getNewToken(oAuth2Client);
}

function getNewToken(oAuth2Client) {
  const authUrl = oAuth2Client.generateAuthUrl({
    access_type: "offline",
    scope: SCOPES,
  });
  console.log(chalk.cyan("Bu adrese giderek yetki verin:"), authUrl);
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(chalk.yellow("Kodu buraya yapıştırın: "), (code) => {
      rl.close();
      oAuth2Client.getToken(code, (err, token) => {
        if (err) return console.error("Token hatası");
        oAuth2Client.setCredentials(token);
        fs.writeFileSync(TOKEN_PATH, JSON.stringify(token));
        resolve(oAuth2Client);
      });
    });
  });
}

async function getLiveChatId(youtube, videoId) {
  const res = await youtube.videos.list({
    part: "liveStreamingDetails",
    id: videoId,
  });
  if (!res.data.items?.[0]?.liveStreamingDetails)
    throw new Error("Canlı yayın bulunamadı.");
  return res.data.items[0].liveStreamingDetails.activeLiveChatId;
}

async function sendMessage(youtube, chatId, message) {
  try {
    await youtube.liveChatMessages.insert({
      part: "snippet",
      resource: {
        snippet: {
          liveChatId: chatId,
          type: "textMessageEvent",
          textMessageDetails: { messageText: message },
        },
      },
    });
  } catch (e) {
    console.log(
      chalk.red("\n[!] Mesaj gönderilemedi (Kota veya yetki sorunu)."),
    );
  }
}

// --- ANA DÖNGÜ VE UI ---
async function run() {
  const auth = await authenticate();
  const youtube = google.youtube({ version: "v3", auth });

  const rlInput = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const videoId = await new Promise((resolve) => {
    rlInput.question(chalk.magenta("Video ID girin: "), resolve);
  });

  const chatId = await getLiveChatId(youtube, videoId);
  console.clear();
  console.log(
    chalk.green.bold(
      `${videoId} yayınına bağlanıldı. Mesaj yazıp Enter'a basabilirsin.\n`,
    ),
  );
  console.log(
    chalk.dim("------------------------------------------------------------"),
  );

  let nextPageToken = null;

  setInterval(async () => {
    try {
      const res = await youtube.liveChatMessages.list({
        liveChatId: chatId,
        part: "snippet,authorDetails",
        pageToken: nextPageToken,
      });
      nextPageToken = res.data.nextPageToken;

      res.data.items.forEach((item) => {
        const time = new Date(item.snippet.publishedAt).toLocaleTimeString();
        const author = chalk.bold.cyan(item.authorDetails.displayName);
        const msg = item.snippet.displayMessage;

        console.log(`${chalk.gray(`[${time}]`)} ${author}: ${msg}`);
      });
    } catch (e) {}
  }, 4000);

  rlInput.on("line", async (line) => {
    if (line.trim().toLowerCase() === "/exit") process.exit();

    if (line.trim()) {
      process.stdout.write("\x1B[1A\x1B[2K");

      await sendMessage(youtube, chatId, line);
      /*
      console.log(
        `${chalk.gray(`[${new Date().toLocaleTimeString()}]`)} ${chalk.bold.green("Siz")}: ${line}`,
      );
      */
    }
  });
}

run().catch((e) => console.error(chalk.red(e.message)));
