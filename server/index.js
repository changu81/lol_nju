const express = require("express");
const axios = require("axios");
const cors = require("cors");
require("dotenv").config({ path: __dirname + '/.env' });

const app = express();
app.use(cors());

const { RIOT_CLIENT_ID, RIOT_CLIENT_SECRET, RIOT_REDIRECT_URI, CLIENT_URL } = process.env;

let playerAccessToken = null;

// 1) OAuth 로그인 시작
app.get("/auth/riot", (req, res) => {
  const authUrl = `https://auth.riotgames.com/authorize?client_id=${RIOT_CLIENT_ID}&redirect_uri=${encodeURIComponent(RIOT_REDIRECT_URI)}&response_type=code&scope=openid`;
  res.redirect(authUrl);
});

// 2) OAuth callback
app.get("/callback", async (req, res) => {
  const code = req.query.code;
  try {
    const tokenRes = await axios.post("https://auth.riotgames.com/token", null, {
      params: {
        grant_type: "authorization_code",
        code,
        redirect_uri: RIOT_REDIRECT_URI,
        client_id: RIOT_CLIENT_ID,
        client_secret: RIOT_CLIENT_SECRET
      },
      headers: { "Content-Type": "application/x-www-form-urlencoded" }
    });
    playerAccessToken = tokenRes.data.access_token;
    res.redirect(`${CLIENT_URL}/dashboard`);
  } catch (err) {
    console.error("OAuth token error:", err.response?.data || err.message);
    res.status(500).send("OAuth 실패");
  }
});

// 3) Player Access Token으로 내전/커스텀 매치 ID 조회
app.get("/matches", async (req, res) => {
  if (!playerAccessToken) return res.status(401).json({ error: "로그인 필요" });

  try {
    const matchRes = await axios.get(
      "https://kr.api.riotgames.com/lol/rso-match/v1/matches/ids",
      { headers: { Authorization: `Bearer ${playerAccessToken}` } }
    );
    res.json(matchRes.data);
  } catch (err) {
    console.error("Match API error:", err.response?.data || err.message);
    res.status(500).json({ error: err.response?.data || err.message });
  }
});

app.listen(process.env.PORT || 5000, () => {
  console.log(`Server running on port ${process.env.PORT || 5000}`);
});
