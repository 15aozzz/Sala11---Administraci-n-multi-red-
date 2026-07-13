const axios = require('axios');
const API_KEY = process.env.YOUTUBE_API_KEY || "YOUR_KEY_HERE"; // I will pass it via command line
async function test() {
  try {
    const res = await axios.get('https://www.googleapis.com/youtube/v3/channels', {
      params: {
        part: 'snippet',
        forHandle: '@MrBeast',
        key: API_KEY
      }
    });
    console.log(JSON.stringify(res.data, null, 2));
  } catch (err) {
    console.error(err.response ? err.response.data : err.message);
  }
}
test();
