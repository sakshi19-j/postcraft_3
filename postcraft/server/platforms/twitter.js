const axios = require("axios");
require("dotenv").config();

exports.publish = async (imageUrl, caption) => {
  await axios.post(
    "https://api.twitter.com/2/tweets",
    { text: caption },
    {
      headers: {
        Authorization: `Bearer ${process.env.TWITTER_BEARER_TOKEN}`,
        "Content-Type": "application/json"
      }
    }
  );
};