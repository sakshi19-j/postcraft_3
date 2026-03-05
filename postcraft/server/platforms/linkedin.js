const axios = require("axios");
require("dotenv").config();

exports.publish = async (imageUrl, caption) => {
  await axios.post(
    "https://api.linkedin.com/v2/ugcPosts",
    {
      author: process.env.LINKEDIN_AUTHOR_URN,
      lifecycleState: "PUBLISHED",
      specificContent: {
        "com.linkedin.ugc.ShareContent": {
          shareCommentary: { text: caption },
          shareMediaCategory: "NONE"
        }
      },
      visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" }
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.LINKEDIN_ACCESS_TOKEN}`,
        "Content-Type": "application/json"
      }
    }
  );
};