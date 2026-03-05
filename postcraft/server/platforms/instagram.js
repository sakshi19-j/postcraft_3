const axios = require("axios");
const fs = require("fs");
require("dotenv").config();

const DB_FILE = "./db.json";

let PAGE_ACCESS_TOKEN = null;
let TOKEN_EXPIRY = 0;


/* ================================
   DATABASE FUNCTIONS
================================ */

function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({
      scheduled: [],
      instagram: { token: null, expiry: 0 }
    }));
  }

  return JSON.parse(fs.readFileSync(DB_FILE));
}

function saveDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}


/* ================================
   LOAD STORED TOKEN
================================ */

function loadStoredToken() {

  const db = loadDB();

  if (db.instagram && db.instagram.token) {

    PAGE_ACCESS_TOKEN = db.instagram.token;
    TOKEN_EXPIRY = db.instagram.expiry;

    console.log("Loaded Instagram token from DB");

  }

}


/* ================================
   SAVE TOKEN
================================ */

function saveToken(token, expiry) {

  const db = loadDB();

  db.instagram = {
    token,
    expiry
  };

  saveDB(db);

}


/* ================================
   REFRESH TOKEN
================================ */

async function refreshLongLivedToken() {

  const response = await axios.get(
    "https://graph.facebook.com/v19.0/oauth/access_token",
    {
      params: {
        grant_type: "fb_exchange_token",
        client_id: process.env.META_APP_ID,
        client_secret: process.env.META_APP_SECRET,
        fb_exchange_token: process.env.INSTAGRAM_USER_TOKEN
      }
    }
  );

  const token = response.data.access_token;
  const expiry = Date.now() + (response.data.expires_in * 1000);

  PAGE_ACCESS_TOKEN = token;
  TOKEN_EXPIRY = expiry;

  saveToken(token, expiry);

  console.log("Instagram token refreshed and saved");

  return token;

}


/* ================================
   GET TOKEN
================================ */

async function getPageAccessToken() {

  const FIVE_DAYS = 5 * 24 * 60 * 60 * 1000;

  if (PAGE_ACCESS_TOKEN && Date.now() < TOKEN_EXPIRY - FIVE_DAYS) {
    return PAGE_ACCESS_TOKEN;
  }

  return await refreshLongLivedToken();

}


/* ================================
   PUBLISH POST
================================ */

async function publish(mediaUrl, caption) {

  const token = await getPageAccessToken();

  if (!mediaUrl) {
    throw new Error("Media URL is missing");
  }

  console.log("Publishing media:", mediaUrl);

  let payload = {
    caption,
    access_token: token
  };

  if (mediaUrl.includes(".mp4")) {
    payload.video_url = mediaUrl;
  } else {
    payload.image_url = mediaUrl;
  }

  console.log("Payload sent to Instagram:", payload);

  const container = await axios.post(
    `https://graph.facebook.com/v19.0/${process.env.INSTAGRAM_ACCOUNT_ID}/media`,
    payload
  );

  const creationId = container.data.id;

  await axios.post(
    `https://graph.facebook.com/v19.0/${process.env.INSTAGRAM_ACCOUNT_ID}/media_publish`,
    {
      creation_id: creationId,
      access_token: token
    }
  );

  return { id: creationId };

}

/* ================================
   EXPORTS
================================ */

exports.publish = publish;
exports.refreshLongLivedToken = refreshLongLivedToken;
exports.loadStoredToken = loadStoredToken;