const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());


const FULL_NAME_LOWERCASE_UNDERSCORES = "taranum_aggarwal";
const DOB_DDMMYYYY = "16012004";
const EMAIL = "taranumaggarwal3@gmail.com";
const ROLL_NUMBER = "22BCE1819";
                    

function isLettersOnly(s) {
  return /^[A-Za-z]+$/.test(s);
}
function isIntegerString(s) {
  // allow leading minus; adjust if negatives are not required
  return /^-?\d+$/.test(s);
}
function toUpper(s) {
  return s.toUpperCase();
}

// Build alternating caps from ALL alphabetic characters found anywhere in input
function buildAlternatingCapsConcat(allTokens) {
  const letters = [];
  for (const token of allTokens) {
    const str = String(token);
    for (const ch of str) {
      if (/[A-Za-z]/.test(ch)) letters.push(ch);
    }
  }
  // reverse and alternate caps starting with Upper
  letters.reverse();
  return letters
    .map((ch, i) => (i % 2 === 0 ? ch.toUpperCase() : ch.toLowerCase()))
    .join("");
}

app.post("/bfhl", (req, res) => {
  try {
    if (!req.is("application/json")) {
      return res.status(400).json({
        is_success: false,
        error: "Content-Type must be application/json"
      });
    }

    const { data } = req.body || {};
    if (!Array.isArray(data)) {
      return res.status(400).json({
        is_success: false,
        error: 'Body must be like: {"data": ["a","1","$"]}'
      });
    }

    const odd_numbers = [];
    const even_numbers = [];
    const alphabets = [];
    const special_characters = [];

    let sumBig = 0n;

    for (const raw of data) {
      const s = String(raw);

      if (isIntegerString(s)) {
        // keep numbers as STRINGS in output
        const nBig = BigInt(s);
        sumBig += nBig;
        if (nBig % 2n === 0n) {
          even_numbers.push(s);
        } else {
          odd_numbers.push(s);
        }
      } else if (isLettersOnly(s)) {
        alphabets.push(toUpper(s));
      } else {
        special_characters.push(s);
      }
    }

    const concat_string = buildAlternatingCapsConcat(data);

    const response = {
      is_success: true,
      user_id: `${FULL_NAME_LOWERCASE_UNDERSCORES}_${DOB_DDMMYYYY}`, // lower + ddmmyyyy
      email: EMAIL,
      roll_number: ROLL_NUMBER,
      odd_numbers,
      even_numbers,
      alphabets,
      special_characters,
      sum: sumBig.toString(), // sum must be a STRING
      concat_string
    };

    return res.status(200).json(response); // 200 on success
  } catch (err) {
    return res.status(500).json({
      is_success: false,
      error: "Server error",
      details: String(err)
    });
  }
});

// Optional health check
app.get("/", (_req, res) => {
  res.json({ status: "ok" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Listening on ${PORT}`));
