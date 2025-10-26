require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const express = require('express');
const app = express();

const token = '7808177610:AAFrgR4l9Nm4K7sKTwUiqJJN5hnRNmxmdDQ';
const bot = new TelegramBot(token, { polling: true });

// تجاهل الرسائل القديمة
function isOldMessage(msgOrQuery) {
  const now = Math.floor(Date.now() / 1000);
  return (now - msgOrQuery.date) > 180;
}

// ترجمة النص إلى الإنجليزية عبر Google Translate المجاني
async function translateToEnglish(text) {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=${encodeURIComponent(text)}`;
    const res = await axios.get(url);
    return res.data[0].map(item => item[0]).join('');
  } catch (e) {
    console.error('translate error', e);
    return text;
  }
}

// روابط صور الهويات (الروابط الأصلية)
const imageLinks = [
  "https://i.ibb.co/sdN2K1Ck/1.jpg",
  "https://i.ibb.co/vrHcDYT/2.jpg", 
  "https://i.ibb.co/KcFH5JDd/3.jpg",
  "https://i.ibb.co/fYPgVtSv/4.jpg",
  "https://i.ibb.co/W4rwyQ5c/5.jpg",
  "https://i.ibb.co/sJM1zBVm/6.jpg",
  "https://i.ibb.co/tM4xLzPY/7.jpg",
  "https://i.ibb.co/fzW9SV7T/8.jpg",
  "https://i.ibb.co/B5tkvQwv/9.jpg",
  "https://i.ibb.co/wZyD2QvJ/10.jpg",
  "https://i.ibb.co/Gv1019Sv/11.jpg",
  "https://i.ibb.co/tM9LMvxY/12.jpg",
  "https://i.ibb.co/bj9Rk8t8/13.jpg",
  "https://i.ibb.co/YFv52DG2/14.jpg",
  "https://i.ibb.co/Q7LCMRd8/15.jpg",
  "https://i.ibb.co/ycxqL1v7/16.jpg",
  "https://i.ibb.co/YBr5Nppw/17.jpg",
  "https://i.ibb.co/60zBBjxp/18.jpg",
  "https://i.ibb.co/jZGYqfGq/19.jpg",
  "https://i.ibb.co/Hpq9RdSs/20.jpg",
  "https://i.ibb.co/g8hZrY6/21.jpg",
  "https://i.ibb.co/tMf2rxhr/22.jpg",
  "https://i.ibb.co/35Npyp55/23.jpg",
  "https://i.ibb.co/t53xXZM/24.jpg",
  "https://i.ibb.co/LdD694b1/25.jpg",
  "https://i.ibb.co/0RKJJcJW/26.jpg",
  "https://i.ibb.co/rXBHPTc/27.jpg",
  "https://i.ibb.co/CKsFKmyf/28.jpg",
  "https://i.ibb.co/23dddfJd/29.jpg",
  "https://i.ibb.co/5xfxGLMj/30.jpg",
  "https://i.ibb.co/TXNxgPR/31.jpg",
  "https://i.ibb.co/cKd2yw8m/32.jpg",
  "https://i.ibb.co/fYbg70HP/33.jpg",
  "https://i.ibb.co/b5gTyQq8/34.jpg",
  "https://i.ibb.co/ZQf3hcR/35.jpg",
  "https://i.ibb.co/zCHP7jC/36.jpg",
  "https://i.ibb.co/HDj4HFmt/37.jpg",
  "https://i.ibb.co/F47s193y/38.jpg",
  "https://i.ibb.co/6RRYmLM5/39.jpg",
  "https://i.ibb.co/G3TgKSVp/40.jpg",
  "https://i.ibb.co/xqKBjLxJ/41.jpg",
  "https://i.ibb.co/991QF3CB/42.jpg",
  "https://i.ibb.co/Wv38WSqG/43.jpg",
  "https://i.ibb.co/fVWKBZdz/44.jpg",
  "https://i.ibb.co/sM9NZBn/45.jpg",
  "https://i.ibb.co/fdV57Gdd/46.jpg",
  "https://i.ibb.co/mrgTtr7T/47.jpg",
  "https://i.ibb.co/Hpk7Q6yj/48.jpg",
  "https://i.ibb.co/mrjG2Dcp/49.jpg",
  "https://i.ibb.co/0jWKxBYW/50.jpg",
  "https://i.ibb.co/kghQTM1N/51.jpg",
  "https://i.ibb.co/sdmjJMFs/52.jpg",
  "https://i.ibb.co/0VrydqV1/53.jpg",
  "https://i.ibb.co/Xf8pqz1B/54.jpg",
  "https://i.ibb.co/spQ16DrC/55.jpg",
  "https://i.ibb.co/BV4jdy13/56.jpg",
  "https://i.ibb.co/0ygVtTMJ/57.jpg",
  "https://i.ibb.co/ynFmr9s5/58.jpg",
  "https://i.ibb.co/9H7pmszX/59.jpg",
  "https://i.ibb.co/bj1gT4Dd/60.jpg",
  "https://i.ibb.co/gLSmjTpY/61.jpg",
  "https://i.ibb.co/fGzC58kQ/62.jpg",
  "https://i.ibb.co/ymTYN4Ps/63.jpg",
  "https://i.ibb.co/wZFMsQvc/64.jpg",
  "https://i.ibb.co/C3kjhHdR/65.jpg",
  "https://i.ibb.co/GvfbSrXw/66.jpg",
  "https://i.ibb.co/nqNC77fm/67.jpg",
  "https://i.ibb.co/rKPPnjRv/68.jpg",
  "https://i.ibb.co/jCBfksy/69.jpg",
  "https://i.ibb.co/FkXDXwYW/70.jpg",
  "https://i.ibb.co/W4YnNsZz/71.jpg",
  "https://i.ibb.co/cShSfqXJ/72.jpg",
  "https://i.ibb.co/zVFjLLXb/73.jpg",
  "https://i.ibb.co/XZTMjsdC/74.jpg",
  "https://i.ibb.co/CKHxbpzY/75.jpg",
  "https://i.ibb.co/Ld8pb3XJ/76.jpg",
  "https://i.ibb.co/sd9fRfd2/77.jpg",
  "https://i.ibb.co/LXvtyxDr/78.jpg",
  "https://i.ibb.co/qY2J2jD2/79.jpg",
  "https://i.ibb.co/XZCJRYLF/80.jpg",
  "https://i.ibb.co/F4M4cZqK/81.jpg",
  "https://i.ibb.co/twd5Jykc/82.jpg",
  "https://i.ibb.co/hRVsf6J1/83.jpg",
  "https://i.ibb.co/JDJpsvd/84.jpg",
  "https://i.ibb.co/9mhWF7kM/85.jpg",
  "https://i.ibb.co/dsF8stYP/86.jpg",
  "https://i.ibb.co/mF48c7NQ/87.jpg",
  "https://i.ibb.co/yFzWMvMj/88.jpg",
  "https://i.ibb.co/rqWfxwS/89.jpg",
  "https://i.ibb.co/Xf7ZkmVM/90.jpg",
  "https://i.ibb.co/jPWd31ct/91.jpg",
  "https://i.ibb.co/bR1nM0Lm/92.jpg",
  "https://i.ibb.co/DD0fz6NM/93.jpg",
  "https://i.ibb.co/LzFWyM3s/94.jpg",
  "https://i.ibb.co/R5WL560/95.jpg",
  "https://i.ibb.co/rfT6jnqt/96.jpg",
  "https://i.ibb.co/1Y0ypjsw/97.jpg",
  "https://i.ibb.co/KpfrR6FH/98.jpg",
  "https://i.ibb.co/jvL637Nt/99.jpg",
  "https://i.ibb.co/0pTZbrmB/100.jpg"
];

const userDownloads = {};
const MAX_DOWNLOADS = 5;
const TIME_WINDOW = 24 * 60 * 60 * 1000;
const pendingUsers = new Map();

// /start
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const opts = {
    reply_markup: {
      inline_keyboard: [
        [
          { text: "توليد صورة 🖼", callback_data: "generate_image" },
          { text: "هويات مزورة 🪪", callback_data: "download_image" }
        ]
      ]
    }
  };
  bot.sendMessage(chatId, "👋 مرحباً! اختر أحد الخيارات:", opts);
});

// معالجة الأزرار
bot.on('callback_query', async (callbackQuery) => {
  const chatId = callbackQuery.message.chat.id;
  const data = callbackQuery.data;

  if (isOldMessage(callbackQuery)) return;

  if (data === 'generate_image') {
    pendingUsers.set(chatId, true);
    return bot.sendMessage(chatId, '📷 أرسل وصف الصورة (بالعربية أو الإنجليزية):');
  }

  if (data === 'download_image') {
    const userId = callbackQuery.from.id;
    const now = Date.now();

    if (!userDownloads[userId] || (now - userDownloads[userId].startTime) > TIME_WINDOW) {
      userDownloads[userId] = { count: 0, startTime: now };
    }

    if (userDownloads[userId].count < MAX_DOWNLOADS) {
      // إرسال الصورة كـ document للحفاظ على الجودة والحجم الأصلي
      const imgUrl = imageLinks[Math.floor(Math.random() * imageLinks.length)];
      try {
        // إرسال كـ document للحفاظ على الجودة الكاملة
        await bot.sendDocument(chatId, imgUrl);
        userDownloads[userId].count += 1;
      } catch (e) {
        console.error('sendDocument error:', e);
        // إذا فشل إرسال document، نرسل كـ photo كبديل
        try {
          await bot.sendPhoto(chatId, imgUrl);
          userDownloads[userId].count += 1;
        } catch (e2) {
          console.error('sendPhoto backup error:', e2);
          bot.sendMessage(chatId, '❌ تعذّر إرسال الهوية، حاول لاحقاً.');
        }
      }
    } else {
      const remaining = TIME_WINDOW - (now - userDownloads[userId].startTime);
      const hours = Math.floor(remaining / 3600000);
      const minutes = Math.floor((remaining % 3600000) / 60000);
      bot.answerCallbackQuery(callbackQuery.id, {
        text: `لقد وصلت الحد الأقصى (5 هويات). حاول بعد ${hours} ساعة و ${minutes} دقيقة.`,
        show_alert: true
      });
    }
  }
});

// استقبال وصف الصورة (توليد)
bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const prompt = msg.text?.trim();
  if (!prompt || !pendingUsers.has(chatId)) return;
  if (isOldMessage(msg)) return;
  pendingUsers.delete(chatId);

  // ✨ رسالة انتظار ثم حذفها قبل إرسال الصورة
  const waitingMsg = await bot.sendMessage(chatId, '✨ جاري إنشاء الصورة، يرجى الانتظار...');
  
  try {
    const englishPrompt = await translateToEnglish(prompt);
    const apiUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(englishPrompt)}?nologo=true&width=1024&height=1024`;

    const res = await axios.get(apiUrl, { responseType: 'arraybuffer', timeout: 60000 });
    const filePath = path.join(__dirname, `${Date.now()}_image.png`);
    fs.writeFileSync(filePath, res.data);

    // نحذف رسالة الانتظار قبل الإرسال
    await bot.deleteMessage(chatId, waitingMsg.message_id).catch(()=>{});

    // نرسل الصورة كـ photo بدون caption
    await bot.sendPhoto(chatId, fs.createReadStream(filePath));
    fs.unlinkSync(filePath);
  } catch (err) {
    console.error('Image generation error:', err);
    // حذف رسالة الانتظار لو موجودة
    await bot.deleteMessage(chatId, waitingMsg.message_id).catch(()=>{});
    bot.sendMessage(chatId, '❌ فشل توليد الصورة. حاول مرة أخرى لاحقاً.');
  }
});

// تنظيف الملفات المؤقتة كل 10 دقائق
setInterval(() => {
  fs.readdirSync(__dirname)
    .filter(f => f.endsWith('.png') || f.endsWith('.jpg'))
    .forEach(f => {
      try { fs.unlinkSync(path.join(__dirname, f)); } catch (e) {}
    });
}, 10 * 60 * 1000);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Bot running on port ${PORT}`));