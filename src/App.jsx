import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";

/* ---------- Sources ---------- */

const DICT_API = "https://api.dictionaryapi.dev/api/v2/entries/en/";
const SUGGEST_API = "https://api.datamuse.com/sug?max=6&s=";
const TRANSLATE_API = "https://api.mymemory.translated.net/get";

/* ---------- Storage keys ---------- */

const KEY = {
  history: "ws-history",
  favorites: "ws-favorites",
  translations: "ws-translations",
  mastery: "ws-mastery",
  cache: "ws-cache",
  theme: "ws-theme",
};

const TABS = [
  { id: "dictionary", label: "Dictionary", key: "1" },
  { id: "translate", label: "Translate", key: "2" },
  { id: "greetings", label: "Greetings", key: "3" },
  { id: "library", label: "Library", key: "4" },
  { id: "practice", label: "Practice", key: "5" },
];

const WORDS = [
  "serendipity", "resilient", "ephemeral", "luminous", "candid", "meticulous",
  "eloquent", "tenacious", "whimsical", "ubiquitous", "laconic", "benevolent",
  "catalyst", "nostalgia", "petrichor", "halcyon", "sonder", "effervescent",
  "quixotic", "mellifluous", "labyrinth", "panacea", "solace", "vivid",
  "gregarious", "wanderlust", "zenith", "pragmatic",
];

const QUICK_PHRASES = [
  "Hello, how are you?",
  "Where is the train station?",
  "How much does this cost?",
  "I would like a coffee, please.",
  "Thank you for your help.",
  "Can you speak more slowly?",
];

const LANGUAGES = [
  { code: "en", name: "English", speech: "en-US" },
  { code: "es", name: "Spanish", speech: "es-ES" },
  { code: "fr", name: "French", speech: "fr-FR" },
  { code: "de", name: "German", speech: "de-DE" },
  { code: "it", name: "Italian", speech: "it-IT" },
  { code: "pt", name: "Portuguese", speech: "pt-BR" },
  { code: "nl", name: "Dutch", speech: "nl-NL" },
  { code: "sv", name: "Swedish", speech: "sv-SE" },
  { code: "no", name: "Norwegian", speech: "nb-NO" },
  { code: "da", name: "Danish", speech: "da-DK" },
  { code: "fi", name: "Finnish", speech: "fi-FI" },
  { code: "pl", name: "Polish", speech: "pl-PL" },
  { code: "cs", name: "Czech", speech: "cs-CZ" },
  { code: "hu", name: "Hungarian", speech: "hu-HU" },
  { code: "ro", name: "Romanian", speech: "ro-RO" },
  { code: "el", name: "Greek", speech: "el-GR" },
  { code: "ru", name: "Russian", speech: "ru-RU" },
  { code: "uk", name: "Ukrainian", speech: "uk-UA" },
  { code: "tr", name: "Turkish", speech: "tr-TR" },
  { code: "ar", name: "Arabic", speech: "ar-SA" },
  { code: "he", name: "Hebrew", speech: "he-IL" },
  { code: "fa", name: "Persian", speech: "fa-IR" },
  { code: "ur", name: "Urdu", speech: "ur-PK" },
  { code: "hi", name: "Hindi", speech: "hi-IN" },
  { code: "bn", name: "Bengali", speech: "bn-BD" },
  { code: "ta", name: "Tamil", speech: "ta-IN" },
  { code: "zh-CN", name: "Chinese (Simplified)", speech: "zh-CN" },
  { code: "ja", name: "Japanese", speech: "ja-JP" },
  { code: "ko", name: "Korean", speech: "ko-KR" },
  { code: "vi", name: "Vietnamese", speech: "vi-VN" },
  { code: "th", name: "Thai", speech: "th-TH" },
  { code: "id", name: "Indonesian", speech: "id-ID" },
  { code: "sw", name: "Swahili", speech: "sw-KE" },
  { code: "af", name: "Afrikaans", speech: "af-ZA" },
];

/* p = Hello, Good morning, Thank you, Goodbye. r = romanization (non-Latin scripts). */
const GREETINGS = [
  { name: "English", speech: "en-US", p: ["Hello", "Good morning", "Thank you", "Goodbye"] },
  { name: "Spanish", speech: "es-ES", p: ["Hola", "Buenos días", "Gracias", "Adiós"] },
  { name: "French", speech: "fr-FR", p: ["Bonjour", "Bonjour", "Merci", "Au revoir"] },
  { name: "German", speech: "de-DE", p: ["Hallo", "Guten Morgen", "Danke", "Auf Wiedersehen"] },
  { name: "Italian", speech: "it-IT", p: ["Ciao", "Buongiorno", "Grazie", "Arrivederci"] },
  { name: "Portuguese", speech: "pt-BR", p: ["Olá", "Bom dia", "Obrigado", "Adeus"] },
  { name: "Dutch", speech: "nl-NL", p: ["Hallo", "Goedemorgen", "Dank je", "Tot ziens"] },
  { name: "Swedish", speech: "sv-SE", p: ["Hej", "God morgon", "Tack", "Hej då"] },
  { name: "Norwegian", speech: "nb-NO", p: ["Hei", "God morgen", "Takk", "Ha det"] },
  { name: "Danish", speech: "da-DK", p: ["Hej", "God morgen", "Tak", "Farvel"] },
  { name: "Finnish", speech: "fi-FI", p: ["Hei", "Hyvää huomenta", "Kiitos", "Näkemiin"] },
  { name: "Polish", speech: "pl-PL", p: ["Cześć", "Dzień dobry", "Dziękuję", "Do widzenia"] },
  { name: "Czech", speech: "cs-CZ", p: ["Ahoj", "Dobré ráno", "Děkuji", "Na shledanou"] },
  { name: "Hungarian", speech: "hu-HU", p: ["Szia", "Jó reggelt", "Köszönöm", "Viszlát"] },
  { name: "Romanian", speech: "ro-RO", p: ["Salut", "Bună dimineața", "Mulțumesc", "La revedere"] },
  { name: "Greek", speech: "el-GR", p: ["Γεια σας", "Καλημέρα", "Ευχαριστώ", "Αντίο"], r: ["Yia sas", "Kalimera", "Efcharistó", "Antío"] },
  { name: "Russian", speech: "ru-RU", p: ["Привет", "Доброе утро", "Спасибо", "До свидания"], r: ["Privet", "Dobroye utro", "Spasibo", "Do svidaniya"] },
  { name: "Ukrainian", speech: "uk-UA", p: ["Привіт", "Доброго ранку", "Дякую", "До побачення"], r: ["Pryvit", "Dobroho ranku", "Dyakuyu", "Do pobachennya"] },
  { name: "Turkish", speech: "tr-TR", p: ["Merhaba", "Günaydın", "Teşekkür ederim", "Hoşça kal"] },
  { name: "Arabic", speech: "ar-SA", p: ["مرحبا", "صباح الخير", "شكرًا", "مع السلامة"], r: ["Marhaban", "Sabah al-khayr", "Shukran", "Ma'a as-salama"] },
  { name: "Hebrew", speech: "he-IL", p: ["שלום", "בוקר טוב", "תודה", "להתראות"], r: ["Shalom", "Boker tov", "Toda", "Lehitraot"] },
  { name: "Persian", speech: "fa-IR", p: ["سلام", "صبح بخیر", "متشکرم", "خداحافظ"], r: ["Salâm", "Sobh bekheyr", "Mamnoon", "Khodâhafez"] },
  { name: "Urdu", speech: "ur-PK", p: ["آداب", "صبح بخیر", "شکریہ", "خدا حافظ"], r: ["Aadaab", "Subh bakhair", "Shukriya", "Khuda hafiz"] },
  { name: "Hindi", speech: "hi-IN", p: ["नमस्ते", "सुप्रभात", "धन्यवाद", "अलविदा"], r: ["Namaste", "Suprabhat", "Dhanyavaad", "Alvida"] },
  { name: "Bengali", speech: "bn-BD", p: ["নমস্কার", "শুভ সকাল", "ধন্যবাদ", "বিদায়"], r: ["Nomoskar", "Shubho shokal", "Dhonnobad", "Bidaay"] },
  { name: "Tamil", speech: "ta-IN", p: ["வணக்கம்", "காலை வணக்கம்", "நன்றி", "போய் வருகிறேன்"], r: ["Vanakkam", "Kaalai vanakkam", "Nandri", "Poi varugiren"] },
  { name: "Nepali", speech: "ne-NP", p: ["नमस्ते", "शुभ प्रभात", "धन्यवाद", "बिदा"], r: ["Namaste", "Shubha prabhat", "Dhanyabad", "Bida"] },
  { name: "Mandarin", speech: "zh-CN", p: ["你好", "早上好", "谢谢", "再见"], r: ["Nǐ hǎo", "Zǎoshang hǎo", "Xièxie", "Zàijiàn"] },
  { name: "Cantonese", speech: "zh-HK", p: ["你好", "早晨", "多謝", "再見"], r: ["Nei hou", "Zou san", "Do je", "Zoi gin"] },
  { name: "Japanese", speech: "ja-JP", p: ["こんにちは", "おはようございます", "ありがとう", "さようなら"], r: ["Konnichiwa", "Ohayō gozaimasu", "Arigatō", "Sayōnara"] },
  { name: "Korean", speech: "ko-KR", p: ["안녕하세요", "좋은 아침이에요", "감사합니다", "안녕히 계세요"], r: ["Annyeonghaseyo", "Joeun achimieyo", "Gamsahamnida", "Annyeonghi gyeseyo"] },
  { name: "Vietnamese", speech: "vi-VN", p: ["Xin chào", "Chào buổi sáng", "Cảm ơn", "Tạm biệt"] },
  { name: "Thai", speech: "th-TH", p: ["สวัสดี", "อรุณสวัสดิ์", "ขอบคุณ", "ลาก่อน"], r: ["Sawasdee", "Arun sawat", "Khob khun", "Laa gon"] },
  { name: "Indonesian", speech: "id-ID", p: ["Halo", "Selamat pagi", "Terima kasih", "Sampai jumpa"] },
  { name: "Malay", speech: "ms-MY", p: ["Helo", "Selamat pagi", "Terima kasih", "Selamat tinggal"] },
  { name: "Filipino", speech: "fil-PH", p: ["Kumusta", "Magandang umaga", "Salamat", "Paalam"] },
  { name: "Swahili", speech: "sw-KE", p: ["Habari", "Habari za asubuhi", "Asante", "Kwaheri"] },
  { name: "Yoruba", speech: "yo-NG", p: ["Bawo ni", "Ẹ kú àárọ̀", "Ẹ ṣé", "Ó dàbọ̀"] },
  { name: "Hausa", speech: "ha-NG", p: ["Sannu", "Barka da safiya", "Na gode", "Sai an jima"] },
  { name: "Zulu", speech: "zu-ZA", p: ["Sawubona", "Sawubona ekuseni", "Ngiyabonga", "Sala kahle"] },
  { name: "Afrikaans", speech: "af-ZA", p: ["Hallo", "Goeie môre", "Dankie", "Totsiens"] },
  { name: "Maori", speech: "mi-NZ", p: ["Kia ora", "Ata mārie", "Kia ora", "Ka kite anō"] },
  { name: "Hawaiian", speech: "haw", p: ["Aloha", "Aloha kakahiaka", "Mahalo", "A hui hou"] },
  { name: "Esperanto", speech: "eo", p: ["Saluton", "Bonan matenon", "Dankon", "Ĝis revido"] },
  { name: "Latin", speech: "la", p: ["Salve", "Salve", "Gratias", "Vale"] },
  { name: "Icelandic", speech: "is-IS", p: ["Halló", "Góðan daginn", "Takk", "Bless"] },
  { name: "Georgian", speech: "ka-GE", p: ["გამარჯობა", "დილა მშვიდობისა", "მადლობა", "ნახვამდის"], r: ["Gamarjoba", "Dila mshvidobisa", "Madloba", "Nakhvamdis"] },
  { name: "Armenian", speech: "hy-AM", p: ["Բարեւ", "Բարի լույս", "Շնորհակալություն", "Ցտեսություն"], r: ["Barev", "Bari luys", "Shnorhakalutyun", "Ts'tesut'yun"] },
  { name: "Mongolian", speech: "mn-MN", p: ["Сайн байна уу", "Өглөөний мэнд", "Баярлалаа", "Баяртай"], r: ["Sain baina uu", "Öglöönii mend", "Bayarlalaa", "Bayartai"] },
  { name: "Kazakh", speech: "kk-KZ", p: ["Сәлеметсіз бе", "Қайырлы таң", "Рақмет", "Сау болыңыз"], r: ["Sälemetsiz be", "Qairly tañ", "Rahmet", "Sau bolyñyz"] },
];

const PHRASE_LABELS = ["Hello", "Good morning", "Thank you", "Goodbye"];

/* ---------- Helpers ---------- */

const load = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the app keeps working */
  }
};

const pickOne = (list) => list[Math.floor(Math.random() * list.length)];

const langOf = (code) => LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];

function wordOfTheDay() {
  return WORDS[Math.floor(Date.now() / 86400000) % WORDS.length];
}

function uniqueBy(list, key) {
  const seen = new Set();
  return list.filter((item) => {
    const value = item[key];
    if (seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}

function unique(list) {
  return [...new Set(list.filter(Boolean))];
}

function getPhonetic(entry) {
  return entry?.phonetic || entry?.phonetics?.find((p) => p.text)?.text || "";
}

function accentOf(phonetic) {
  if (phonetic.audio?.includes("-us")) return "US";
  if (phonetic.audio?.includes("-uk")) return "UK";
  return "General";
}

function pickAudio(entry, accent) {
  const withAudio = (entry?.phonetics || []).filter((p) => p.audio?.trim());
  if (!withAudio.length) return "";
  const marker = accent === "uk" ? "-uk" : "-us";
  const match = withAudio.find((p) => p.audio.includes(marker));
  return (match || withAudio[0]).audio;
}

function speak(text, { lang = "en-US", rate = 0.9, onStart, onEnd } = {}) {
  if (!("speechSynthesis" in window) || !text) {
    onEnd?.();
    return;
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = rate;
  const base = lang.split("-")[0].toLowerCase();
  const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(base));
  if (voice) utterance.voice = voice;
  utterance.onstart = onStart;
  utterance.onend = onEnd;
  utterance.onerror = onEnd;
  synth.speak(utterance);
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function Highlight({ text, word }) {
  if (!word) return text;
  const parts = text.split(new RegExp(`(${escapeRegex(word)})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === word.toLowerCase() ? (
      <mark key={i}>{part}</mark>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

function Wave({ active }) {
  return (
    <span className={`wave ${active ? "is-on" : ""}`} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <i key={i} style={{ animationDelay: `${i * 0.12}s` }} />
      ))}
    </span>
  );
}

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function dayLabel(ts) {
  const d = new Date(ts);
  const today = new Date();
  const startOf = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((startOf(today) - startOf(d)) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}

function groupByDay(items) {
  const groups = [];
  for (const item of items) {
    const label = dayLabel(item.ts);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.items.push(item);
    else groups.push({ label, items: [item] });
  }
  return groups;
}

/* Dictionary lookups are cached so repeat words load instantly and work offline. */
async function fetchEntries(term) {
  const cache = load(KEY.cache, {});
  if (cache[term]) return cache[term];

  const response = await fetch(DICT_API + encodeURIComponent(term));
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Lookup failed");

  const data = await response.json();
  if (!Array.isArray(data) || data.length === 0) return null;

  const next = { ...cache, [term]: data };
  const keys = Object.keys(next);
  if (keys.length > 60) delete next[keys[0]];
  save(KEY.cache, next);
  return data;
}

async function translateText(text, from, to) {
  const url = `${TRANSLATE_API}?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(
    from
  )}|${encodeURIComponent(to)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Translation service is unavailable.");
  const json = await response.json();
  if (String(json.responseStatus) !== "200") {
    throw new Error(json.responseDetails || "This language pair is not available.");
  }
  return json.responseData.translatedText;
}

/* ---------- App ---------- */

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const initialTab = TABS.some((t) => t.id === params.get("tab")) ? params.get("tab") : "dictionary";
  const initialWord = params.get("word") || "";

  const [tab, setTab] = useState(initialTab);
  const [theme, setTheme] = useState(() => load(KEY.theme, "light"));
  const [toast, setToast] = useState("");
  const [showShortcuts, setShowShortcuts] = useState(false);

  // Dictionary
  const [query, setQuery] = useState(initialWord);
  const [word, setWord] = useState("");
  const [entries, setEntries] = useState([]);
  const [status, setStatus] = useState("idle");
  const [suggestions, setSuggestions] = useState([]);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [accent, setAccent] = useState("us");
  const [slow, setSlow] = useState(false);
  const [playing, setPlaying] = useState(false);

  // Library
  const [history, setHistory] = useState(() => load(KEY.history, []));
  const [favorites, setFavorites] = useState(() => load(KEY.favorites, []));
  const [translations, setTranslations] = useState(() => load(KEY.translations, []));
  const [mastery, setMastery] = useState(() => load(KEY.mastery, {}));
  const [libTab, setLibTab] = useState("history");
  const [libSearch, setLibSearch] = useState("");
  const [editingNote, setEditingNote] = useState("");
  const [noteDraft, setNoteDraft] = useState("");

  // Translate
  const [tFrom, setTFrom] = useState("en");
  const [tTo, setTTo] = useState("es");
  const [tInput, setTInput] = useState("");
  const [tOutput, setTOutput] = useState("");
  const [tStatus, setTStatus] = useState("idle");
  const [tError, setTError] = useState("");

  // Greetings
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [gSearch, setGSearch] = useState("");
  const [playingAll, setPlayingAll] = useState(false);
  const [activeLang, setActiveLang] = useState("");

  // Practice
  const [deck, setDeck] = useState([]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [card, setCard] = useState(null);
  const [session, setSession] = useState({ got: 0, again: 0 });

  const inputRef = useRef(null);
  const audioRef = useRef(null);
  const requestRef = useRef(0);
  const toastTimer = useRef(null);
  const tRequest = useRef(0);
  const runRef = useRef(0);
  const fileRef = useRef(null);

  /* Derived dictionary data */
  const entry = entries[0];
  const entryWord = entry?.word || word;
  const savedKey = entryWord.toLowerCase();
  const isFav = favorites.some((f) => f.word === savedKey);
  const meanings = entries.flatMap((e) => e.meanings || []);
  const phonetic = getPhonetic(entry);
  const pronunciations = uniqueBy(
    entries.flatMap((e) => e.phonetics || []).filter((p) => p.text),
    "text"
  );
  const origins = unique(entries.map((e) => e.origin));
  const partsOfSpeech = unique(meanings.map((m) => m.partOfSpeech));
  const examples = uniqueBy(
    meanings.flatMap((m) =>
      (m.definitions || [])
        .filter((d) => d.example)
        .map((d) => ({ text: d.example, pos: m.partOfSpeech }))
    ),
    "text"
  ).slice(0, 8);
  const senseCount = meanings.reduce((total, m) => total + (m.definitions?.length || 0), 0);
  const synonyms = unique(
    meanings.flatMap((m) => [...(m.synonyms || []), ...(m.definitions || []).flatMap((d) => d.synonyms || [])])
  ).slice(0, 14);
  const antonyms = unique(
    meanings.flatMap((m) => [...(m.antonyms || []), ...(m.definitions || []).flatMap((d) => d.antonyms || [])])
  ).slice(0, 14);
  const hasAudio = Boolean(pickAudio(entry, accent));

  const masteryOf = (w) => mastery[w] || { c: 0, w: 0 };

  const suggestTerm = useMemo(() => query.trim().toLowerCase(), [query]);

  /* Persistence and theme */
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    save(KEY.theme, theme);
  }, [theme]);

  useEffect(() => save(KEY.history, history), [history]);
  useEffect(() => save(KEY.favorites, favorites), [favorites]);
  useEffect(() => save(KEY.translations, translations), [translations]);
  useEffect(() => save(KEY.mastery, mastery), [mastery]);

  /* Keep the URL shareable */
  useEffect(() => {
    const p = new URLSearchParams();
    p.set("tab", tab);
    if (tab === "dictionary" && word) p.set("word", word);
    window.history.replaceState(null, "", `?${p.toString()}`);
  }, [tab, word]);

  /* Open a word from the link on first load */
  useEffect(() => {
    if (initialTab === "dictionary" && initialWord) lookup(initialWord);
    return () => stopAll();
    // Runs once on mount, reading the URL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Keyboard shortcuts */
  useEffect(() => {
    const onKey = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Escape") {
        setShowShortcuts(false);
        setSuggestions([]);
        return;
      }
      const tag = document.activeElement?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (typing) return;

      if (event.key === "?") {
        setShowShortcuts((v) => !v);
        return;
      }
      if (event.key === "/" && tab === "dictionary") {
        event.preventDefault();
        inputRef.current?.focus();
        return;
      }
      if (event.key.toLowerCase() === "r" && tab === "dictionary") {
        lookup(pickOne(WORDS));
        return;
      }
      const hit = TABS.find((t) => t.key === event.key);
      if (hit) changeTab(hit.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tab]);

  /* Autocomplete suggestions */
  useEffect(() => {
    if (tab !== "dictionary" || suggestTerm.length < 2 || suggestTerm === word) {
      setSuggestions([]);
      setActiveSuggestion(-1);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(SUGGEST_API + encodeURIComponent(suggestTerm), {
          signal: controller.signal,
        });
        const list = await res.json();
        setSuggestions(list.map((item) => item.word).slice(0, 6));
        setActiveSuggestion(-1);
      } catch {
        /* suggestions are optional */
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [suggestTerm, word, tab]);

  /* Live translation, debounced */
  useEffect(() => {
    const text = tInput.trim();
    if (!text) {
      setTOutput("");
      setTStatus("idle");
      return;
    }
    if (tFrom === tTo) {
      setTOutput(text);
      setTStatus("done");
      return;
    }
    const id = ++tRequest.current;
    setTStatus("loading");
    const timer = setTimeout(async () => {
      try {
        const out = await translateText(text.slice(0, 400), tFrom, tTo);
        if (id !== tRequest.current) return;
        setTOutput(out);
        setTStatus("done");
        setTranslations((prev) =>
          [
            { id: String(Date.now()), from: tFrom, to: tTo, text, result: out, ts: Date.now() },
            ...prev.filter((t) => !(t.text === text && t.from === tFrom && t.to === tTo)),
          ].slice(0, 100)
        );
      } catch (err) {
        if (id !== tRequest.current) return;
        setTError(err.message);
        setTStatus("error");
      }
    }, 700);
    return () => clearTimeout(timer);
  }, [tInput, tFrom, tTo]);

  /* Start a flashcard session when Practice opens */
  useEffect(() => {
    if (tab === "practice" && deck.length === 0 && favorites.length > 0) {
      startPractice(favorites);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, favorites.length]);

  /* ---------- Actions ---------- */

  function flash(message) {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 1800);
  }

  function stopAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setPlaying(false);
  }

  function stopAll() {
    runRef.current++;
    stopAudio();
    setPlayingAll(false);
    setActiveLang("");
  }

  function changeTab(id) {
    stopAll();
    setTab(id);
  }

  async function lookup(raw) {
    const term = raw.trim().toLowerCase();
    if (!term) return;

    stopAudio();
    setTab("dictionary");
    setSuggestions([]);
    setActiveSuggestion(-1);
    setQuery(term);
    setWord(term);
    setStatus("loading");

    const id = ++requestRef.current;
    try {
      const data = await fetchEntries(term);
      if (id !== requestRef.current) return;
      if (!data) {
        setEntries([]);
        setStatus("notfound");
        return;
      }
      setEntries(data);
      setStatus("done");
      setHistory((prev) =>
        [{ word: term, ts: Date.now() }, ...prev.filter((h) => h.word !== term)].slice(0, 300)
      );
    } catch {
      if (id === requestRef.current) {
        setEntries([]);
        setStatus("error");
      }
    }
  }

  function pronounce() {
    if (!entry) return;
    stopAudio();
    const fallback = () =>
      speak(entry.word, {
        lang: accent === "uk" ? "en-GB" : "en-US",
        rate: slow ? 0.55 : 0.9,
        onStart: () => setPlaying(true),
        onEnd: () => setPlaying(false),
      });

    const url = pickAudio(entry, accent);
    if (!url) {
      fallback();
      return;
    }
    const audio = new Audio(url);
    audio.playbackRate = slow ? 0.75 : 1;
    audio.onplaying = () => setPlaying(true);
    audio.onended = () => setPlaying(false);
    audio.onerror = () => {
      setPlaying(false);
      fallback();
    };
    audioRef.current = audio;
    audio.play().catch(() => {
      setPlaying(false);
      fallback();
    });
  }

  function toggleFavorite(w) {
    const key = w.toLowerCase();
    const was = favorites.some((f) => f.word === key);
    setFavorites((prev) =>
      was
        ? prev.filter((f) => f.word !== key)
        : [{ word: key, savedAt: Date.now(), note: "" }, ...prev]
    );
    flash(was ? "Removed from favorites" : "Added to favorites");
  }

  async function copyText(text, message) {
    try {
      await navigator.clipboard.writeText(text);
      flash(message);
    } catch {
      flash("Copy not available here");
    }
  }

  function wordLink(term) {
    const p = new URLSearchParams({ tab: "dictionary", word: term });
    return `${window.location.origin}${window.location.pathname}?${p.toString()}`;
  }

  function handleSearchKeys(event) {
    if (!suggestions.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveSuggestion((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveSuggestion((i) => Math.max(i - 1, -1));
    } else if (event.key === "Enter" && activeSuggestion >= 0) {
      event.preventDefault();
      lookup(suggestions[activeSuggestion]);
    }
  }

  /* Translate actions */

  function swapLanguages() {
    setTFrom(tTo);
    setTTo(tFrom);
    if (tOutput && tStatus === "done") setTInput(tOutput);
  }

  /* Greetings actions */

  function speakGreeting(g) {
    stopAll();
    setActiveLang(g.name);
    speak(g.p[phraseIdx], {
      lang: g.speech,
      rate: 0.85,
      onEnd: () => setActiveLang(""),
    });
  }

  function playAll(list) {
    stopAll();
    const run = runRef.current;
    let i = 0;
    setPlayingAll(true);
    const next = () => {
      if (run !== runRef.current) return;
      if (i >= list.length) {
        setPlayingAll(false);
        setActiveLang("");
        return;
      }
      const g = list[i++];
      setActiveLang(g.name);
      speak(g.p[phraseIdx], {
        lang: g.speech,
        rate: 0.85,
        onEnd: () => setTimeout(next, 300),
      });
    };
    next();
  }

  /* Practice actions */

  function startPractice(list = favorites) {
    const words = list.map((f) => f.word);
    setDeck([...words].sort(() => Math.random() - 0.5));
    setIndex(0);
    setRevealed(false);
    setCard(null);
    setSession({ got: 0, again: 0 });
  }

  async function revealCard() {
    const w = deck[index];
    setRevealed(true);
    setCard({ word: w, status: "loading" });
    try {
      const data = await fetchEntries(w);
      const e = data?.[0];
      const sense = e?.meanings?.[0];
      const def = sense?.definitions?.[0];
      setCard({
        word: w,
        status: "done",
        phonetic: getPhonetic(e),
        partOfSpeech: sense?.partOfSpeech || "",
        meaning: def?.definition || "No definition found.",
        example: def?.example || "",
      });
    } catch {
      setCard({ word: w, status: "error" });
    }
  }

  function answer(knew) {
    const w = deck[index];
    setMastery((prev) => {
      const cur = prev[w] || { c: 0, w: 0 };
      return { ...prev, [w]: knew ? { ...cur, c: cur.c + 1 } : { ...cur, w: cur.w + 1 } };
    });
    if (!knew) setDeck((d) => [...d, w]);
    setSession((s) => ({ got: s.got + (knew ? 1 : 0), again: s.again + (knew ? 0 : 1) }));
    setIndex((i) => i + 1);
    setRevealed(false);
    setCard(null);
  }

  /* Backup */

  function exportData() {
    const payload = {
      app: "wordscope",
      version: 2,
      exportedAt: new Date().toISOString(),
      history,
      favorites,
      translations,
      mastery,
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `wordscope-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flash("Backup downloaded");
  }

  async function importData(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.app !== "wordscope") throw new Error("not a backup");
      const byNewest = (a, b) => (b.ts || 0) - (a.ts || 0);
      if (Array.isArray(data.history)) {
        setHistory((prev) => uniqueBy([...data.history, ...prev].sort(byNewest), "word").slice(0, 300));
      }
      if (Array.isArray(data.favorites)) {
        setFavorites((prev) => uniqueBy([...prev, ...data.favorites], "word"));
      }
      if (Array.isArray(data.translations)) {
        setTranslations((prev) => uniqueBy([...data.translations, ...prev].sort(byNewest), "id").slice(0, 100));
      }
      if (data.mastery && typeof data.mastery === "object") {
        setMastery((prev) => ({ ...data.mastery, ...prev }));
      }
      flash("Backup imported");
    } catch {
      flash("That file is not a WordScope backup");
    }
  }

  /* ---------- Renderers ---------- */

  function renderWord() {
    if (status === "idle") {
      return (
        <div className="status">
          <h3>Start with any word</h3>
          <p>Try “serendipity”, “resilient” or “ephemeral”, or press R for a random word.</p>
        </div>
      );
    }

    if (status === "loading") {
      return (
        <article className="word-card" aria-busy="true">
          <div className="skeleton" style={{ height: 80, width: "45%" }} />
          <div className="skeleton" style={{ height: 18, width: "30%", marginTop: 18 }} />
          <div className="skeleton" style={{ height: 130, marginTop: 34 }} />
        </article>
      );
    }

    if (status === "notfound") {
      return (
        <div className="status">
          <h3>No entry for “{word}”</h3>
          <p>Check the spelling, or try the base form of the word.</p>
        </div>
      );
    }

    if (status === "error") {
      return (
        <div className="status error">
          <h3>Dictionary unavailable</h3>
          <p>Check your connection. Words you have looked up before still open from cache.</p>
          <button className="btn" onClick={() => lookup(word)}>Try again</button>
        </div>
      );
    }

    if (!entry) return null;

    return (
      <article className="word-card">
        <div className="word-top">
          <div>
            <h2 className="word-title">{entry.word}</h2>
            {pronunciations.length > 0 ? (
              <div className="pron-chips">
                {pronunciations.map((p) => (
                  <span className="pron-chip" key={p.text}>
                    <b>{accentOf(p)}</b>
                    {p.text}
                  </span>
                ))}
              </div>
            ) : (
              phonetic && (
                <div className="pron-chips">
                  <span className="pron-chip">{phonetic}</span>
                </div>
              )
            )}
          </div>

          <div className="word-actions">
            <button className="play" onClick={pronounce}>
              <Wave active={playing} />
              {playing ? "Playing…" : hasAudio ? "Pronounce" : "Speak word"}
            </button>

            <div className="seg-row">
              <div className="seg" role="group" aria-label="Accent">
                <button className={accent === "us" ? "on" : ""} onClick={() => setAccent("us")}>
                  US
                </button>
                <button className={accent === "uk" ? "on" : ""} onClick={() => setAccent("uk")}>
                  UK
                </button>
              </div>
              <button className={`btn small ${slow ? "on" : ""}`} onClick={() => setSlow((v) => !v)}>
                Slow
              </button>
            </div>

            <div className="ghost-row">
              <button className={`btn ${isFav ? "on" : ""}`} onClick={() => toggleFavorite(entryWord)}>
                {isFav ? "♥ Saved" : "♡ Save"}
              </button>
              <button className="btn" onClick={() => copyText(wordLink(entryWord), "Link copied")}>
                Share
              </button>
              <button
                className="btn"
                onClick={() => {
                  const def = meanings[0]?.definitions?.[0]?.definition || "";
                  copyText(`${entryWord}${phonetic ? ` ${phonetic}` : ""}: ${def}`, "Copied to clipboard");
                }}
              >
                Copy
              </button>
            </div>
          </div>
        </div>

        <div className="stats">
          <div className="stat">
            <strong>{senseCount}</strong>
            <span>Meanings</span>
          </div>
          <div className="stat">
            <strong>{examples.length}</strong>
            <span>Sentences</span>
          </div>
          <div className="stat">
            <strong>{partsOfSpeech.length}</strong>
            <span>Word types</span>
          </div>
        </div>

        {meanings.length > 0 && (
          <section className="section">
            <h2>
              Meaning and use <small>{partsOfSpeech.join(" · ")}</small>
            </h2>
            {meanings.map((meaning, mi) => (
              <div className="sense" key={mi}>
                <span className="sense-pos">{meaning.partOfSpeech}</span>
                {meaning.definitions.slice(0, 5).map((definition, di) => (
                  <div className="def" key={di}>
                    <span className="def-num">{di + 1}.</span>
                    <div>
                      {definition.definition}
                      {definition.example && <div className="def-ex">“{definition.example}”</div>}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </section>
        )}

        {examples.length > 0 && (
          <section className="section">
            <h2>
              In sentences <small>{examples.length} examples</small>
            </h2>
            <div className="examples">
              {examples.map((example, i) => (
                <blockquote className="example" key={i}>
                  <span className="example-pos">{example.pos}</span>
                  <Highlight text={example.text} word={entry.word} />
                </blockquote>
              ))}
            </div>
          </section>
        )}

        <section className="section">
          <h2>
            Word history <small>Etymology</small>
          </h2>
          <div className="history-card">
            {origins.length > 0 ? (
              origins.map((origin, i) => <p key={i}>{origin}</p>)
            ) : (
              <p className="empty">The dictionary has no recorded origin for this word.</p>
            )}
          </div>
        </section>

        {(synonyms.length > 0 || antonyms.length > 0) && (
          <section className="section">
            <h2>Related words</h2>
            {synonyms.length > 0 && (
              <>
                <p className="tag-label">Use instead</p>
                <div className="tags">
                  {synonyms.map((item) => (
                    <button key={item} className="tag" onClick={() => lookup(item)}>
                      {item}
                    </button>
                  ))}
                </div>
              </>
            )}
            {antonyms.length > 0 && (
              <>
                <p className="tag-label">Opposite</p>
                <div className="tags">
                  {antonyms.map((item) => (
                    <button key={item} className="tag opp" onClick={() => lookup(item)}>
                      {item}
                    </button>
                  ))}
                </div>
              </>
            )}
          </section>
        )}
      </article>
    );
  }

  function renderDictionary() {
    return (
      <>
        <section className="page-head">
          <div className="eyebrow">Hear · Understand · Trace · Use</div>
          <h1>Every word, heard and understood.</h1>
          <p className="lead">
            Hear the pronunciation, trace where a word came from, and see it used in real sentences.
          </p>

          <form
            className="search"
            onSubmit={(event) => {
              event.preventDefault();
              lookup(query);
            }}
          >
            <div className="search-box">
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleSearchKeys}
                placeholder="Search a word…"
                aria-label="Search a word"
                autoComplete="off"
                autoFocus
              />
              <span className="kbd">/</span>
              <button className="search-go" type="submit">
                Look up
              </button>
            </div>

            {suggestions.length > 0 && (
              <ul className="suggest" role="listbox">
                {suggestions.map((item, i) => (
                  <li key={item}>
                    <button
                      type="button"
                      className={i === activeSuggestion ? "is-active" : ""}
                      onMouseDown={(event) => {
                        event.preventDefault();
                        lookup(item);
                      }}
                    >
                      {item}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </form>
        </section>

        <div className="layout">
          <main className="main-col">{renderWord()}</main>

          <aside className="aside">
            <div className="panel wotd">
              <p className="panel-title">Word of the day</p>
              <p className="wotd-word">{wordOfTheDay()}</p>
              <button className="wotd-go" onClick={() => lookup(wordOfTheDay())}>
                Open word
              </button>
            </div>

            <div className="panel">
              <p className="panel-title">Favorites</p>
              {favorites.length > 0 ? (
                <div className="chip-list">
                  {favorites.slice(0, 10).map((f) => (
                    <span className="chip" key={f.word}>
                      <button className="chip-main" onClick={() => lookup(f.word)}>
                        {f.word}
                      </button>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="empty">Tap “Save” on any word to keep it here.</p>
              )}
            </div>

            <div className="panel">
              <p className="panel-title">Recent</p>
              {history.length > 0 ? (
                <>
                  <div className="chip-list">
                    {history.slice(0, 8).map((h) => (
                      <span className="chip" key={h.word}>
                        <button className="chip-main" onClick={() => lookup(h.word)}>
                          {h.word}
                        </button>
                      </span>
                    ))}
                  </div>
                  <button className="link-btn" style={{ marginTop: 14 }} onClick={() => changeTab("library")}>
                    See full history →
                  </button>
                </>
              ) : (
                <p className="empty">Words you look up will appear here.</p>
              )}
            </div>
          </aside>
        </div>
      </>
    );
  }

  function renderTranslate() {
    const from = langOf(tFrom);
    const to = langOf(tTo);

    return (
      <>
        <section className="page-head">
          <div className="eyebrow">Translate · 30+ languages</div>
          <h1>Say it in any language.</h1>
          <p className="lead">Type or paste text. It translates as you pause, and you can hear both sides.</p>
        </section>

        <div className="tr-grid">
          <div className="tr-panel">
            <div className="tr-head">
              <select
                className="lang-select"
                value={tFrom}
                onChange={(e) => setTFrom(e.target.value)}
                aria-label="From language"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name}
                  </option>
                ))}
              </select>
              <button
                className="btn small"
                onClick={() => speak(tInput, { lang: from.speech })}
                disabled={!tInput.trim()}
              >
                ▶ Listen
              </button>
            </div>
            <textarea
              className="tr-input"
              value={tInput}
              onChange={(e) => setTInput(e.target.value.slice(0, 400))}
              placeholder="Type something…"
              aria-label="Text to translate"
            />
            <div className="tr-foot">
              <span>{tInput.length} / 400</span>
              <button className="link-btn" onClick={() => setTInput("")}>
                Clear
              </button>
            </div>
          </div>

          <button className="swap-btn" onClick={swapLanguages} aria-label="Swap languages" title="Swap languages">
            ⇄
          </button>

          <div className="tr-panel out">
            <div className="tr-head">
              <select
                className="lang-select"
                value={tTo}
                onChange={(e) => setTTo(e.target.value)}
                aria-label="To language"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name}
                  </option>
                ))}
              </select>
              <button
                className="btn small"
                onClick={() => speak(tOutput, { lang: to.speech })}
                disabled={tStatus !== "done" || !tOutput}
              >
                ▶ Listen
              </button>
            </div>
            <div className="tr-output" aria-live="polite">
              {tStatus === "idle" && <span style={{ color: "var(--subtle)" }}>Translation appears here</span>}
              {tStatus === "loading" && <div className="skeleton" style={{ height: 120 }} />}
              {tStatus === "error" && <span style={{ color: "var(--bad)" }}>{tError}</span>}
              {tStatus === "done" && tOutput}
            </div>
            <div className="tr-actions">
              <button
                className="btn primary small"
                disabled={tStatus !== "done" || !tOutput}
                onClick={() => copyText(tOutput, "Translation copied")}
              >
                Copy translation
              </button>
            </div>
          </div>
        </div>

        <div className="quick-row">
          {QUICK_PHRASES.map((phrase) => (
            <button key={phrase} className="quick-chip" onClick={() => setTInput(phrase)}>
              {phrase}
            </button>
          ))}
        </div>

        {translations.length > 0 && (
          <section className="tr-recent">
            <h2 className="panel-title" style={{ marginBottom: 12 }}>Recent translations</h2>
            <ul className="rows">
              {translations.slice(0, 4).map((t) => (
                <li className="tr-row" key={t.id}>
                  <div className="tr-row-main">
                    <span className="pair-tag">
                      {langOf(t.from).name} → {langOf(t.to).name}
                    </span>
                    <p className="tr-src">{t.text}</p>
                    <p className="tr-out">{t.result}</p>
                  </div>
                  <div className="tr-row-actions">
                    <button
                      className="icon-btn"
                      aria-label="Reuse"
                      onClick={() => {
                        setTFrom(t.from);
                        setTTo(t.to);
                        setTInput(t.text);
                      }}
                    >
                      ↺
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </>
    );
  }

  function renderGreetings() {
    const q = gSearch.trim().toLowerCase();
    const list = GREETINGS.filter(
      (g) =>
        !q ||
        g.name.toLowerCase().includes(q) ||
        g.p.some((p) => p.toLowerCase().includes(q)) ||
        (g.r || []).some((r) => r.toLowerCase().includes(q))
    );

    return (
      <>
        <section className="page-head">
          <div className="eyebrow">Greetings · {GREETINGS.length} languages</div>
          <h1>Hello, in every language.</h1>
          <p className="lead">
            Pick a phrase, then tap any card to hear it. Or play the whole world in sequence.
          </p>
        </section>

        <div className="gr-top">
          <div className="pill-row">
            {PHRASE_LABELS.map((label, i) => (
              <button
                key={label}
                className={`pill ${phraseIdx === i ? "on" : ""}`}
                onClick={() => {
                  stopAll();
                  setPhraseIdx(i);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="gr-actions">
            <input
              className="field"
              value={gSearch}
              onChange={(e) => setGSearch(e.target.value)}
              placeholder="Search a language…"
              aria-label="Search languages"
            />
            {playingAll ? (
              <button className="btn" onClick={stopAll}>
                ■ Stop
              </button>
            ) : (
              <button className="btn primary" onClick={() => playAll(list)} disabled={!list.length}>
                ▶ Hear all {list.length}
              </button>
            )}
          </div>
        </div>

        <p className="muted-line" style={{ marginTop: 14 }}>
          {list.length} languages · {PHRASE_LABELS[phraseIdx].toLowerCase()}
        </p>

        <div className="gr-grid">
          {list.map((g) => (
            <button
              key={g.name}
              className={`gr-card ${activeLang === g.name ? "on" : ""}`}
              onClick={() => speakGreeting(g)}
              aria-label={`Hear ${PHRASE_LABELS[phraseIdx]} in ${g.name}`}
            >
              <span className="gr-lang">{g.name}</span>
              <span className="gr-native" lang={g.speech}>
                {g.p[phraseIdx]}
              </span>
              {g.r && <span className="gr-roman">{g.r[phraseIdx]}</span>}
            </button>
          ))}
        </div>

        {list.length === 0 && <p className="empty" style={{ marginTop: 24 }}>No language matches “{gSearch}”.</p>}
      </>
    );
  }

  function renderLibrary() {
    const q = libSearch.trim().toLowerCase();
    const mastered = Object.values(mastery).filter((m) => m.c >= 3 && m.c > m.w).length;

    const stats = [
      ["Lookups", history.length],
      ["Favorites", favorites.length],
      ["Translations", translations.length],
      ["Mastered", mastered],
    ];

    return (
      <>
        <section className="page-head">
          <div className="eyebrow">Your library</div>
          <h1>Everything you have explored.</h1>
          <p className="lead">History, favorites with notes, and translations. Back them up any time.</p>
        </section>

        <div className="lib-stats">
          {stats.map(([label, value]) => (
            <div className="stat" key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>

        <div className="lib-bar">
          <div className="seg seg-3" role="tablist">
            {[
              ["history", "History"],
              ["favorites", "Favorites"],
              ["translations", "Translations"],
            ].map(([id, label]) => (
              <button key={id} className={libTab === id ? "on" : ""} onClick={() => setLibTab(id)}>
                {label}
              </button>
            ))}
          </div>
          <input
            className="field grow"
            value={libSearch}
            onChange={(e) => setLibSearch(e.target.value)}
            placeholder="Filter…"
            aria-label="Filter library"
            style={{ minWidth: 180 }}
          />
          <button className="btn small" onClick={exportData}>
            Export
          </button>
          <button className="btn small" onClick={() => fileRef.current?.click()}>
            Import
          </button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={importData} />
        </div>

        {libTab === "history" && renderHistory(q)}
        {libTab === "favorites" && renderFavorites(q)}
        {libTab === "translations" && renderTranslations(q)}
      </>
    );
  }

  function renderHistory(q) {
    const items = history.filter((h) => !q || h.word.includes(q));
    if (!items.length) {
      return (
        <p className="empty">
          {history.length ? "No matches." : "Words you look up appear here, grouped by day."}
        </p>
      );
    }
    return (
      <>
        <div className="lib-actions">
          <button className="link-btn" onClick={() => setHistory([])}>
            Clear all history
          </button>
        </div>
        {groupByDay(items).map((group) => (
          <div className="day" key={group.label}>
            <p className="day-label">{group.label}</p>
            <ul className="rows">
              {group.items.map((h) => {
                const fav = favorites.some((f) => f.word === h.word);
                return (
                  <li className="row" key={h.word}>
                    <button className="row-main" onClick={() => lookup(h.word)}>
                      <b>{h.word}</b>
                      <span>{formatTime(h.ts)}</span>
                    </button>
                    <button
                      className={`icon-btn ${fav ? "on" : ""}`}
                      onClick={() => toggleFavorite(h.word)}
                      aria-label={fav ? "Remove favorite" : "Add favorite"}
                    >
                      ♥
                    </button>
                    <button
                      className="icon-btn"
                      onClick={() => setHistory((prev) => prev.filter((x) => x.word !== h.word))}
                      aria-label="Delete from history"
                    >
                      ×
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </>
    );
  }

  function renderFavorites(q) {
    const items = favorites.filter(
      (f) => !q || f.word.includes(q) || (f.note || "").toLowerCase().includes(q)
    );
    if (!items.length) {
      return (
        <p className="empty">{favorites.length ? "No matches." : "Tap ♥ on any word to save it here."}</p>
      );
    }
    return (
      <ul className="rows">
        {items.map((f) => {
          const m = masteryOf(f.word);
          const editing = editingNote === f.word;
          return (
            <li className="fav" key={f.word}>
              <div className="fav-top">
                <button className="row-main" onClick={() => lookup(f.word)}>
                  <b>{f.word}</b>
                  <span className="badge">
                    {m.c} right · {m.w} missed
                  </span>
                </button>
                <button
                  className="icon-btn"
                  aria-label="Edit note"
                  onClick={() => {
                    setEditingNote(editing ? "" : f.word);
                    setNoteDraft(f.note || "");
                  }}
                >
                  ✎
                </button>
                <button className="icon-btn on" onClick={() => toggleFavorite(f.word)} aria-label="Remove favorite">
                  ♥
                </button>
              </div>

              {editing ? (
                <div className="note-edit">
                  <textarea
                    className="note-input"
                    value={noteDraft}
                    maxLength={300}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="A memory, a sentence of your own, or a reminder…"
                  />
                  <div>
                    <button
                      className="btn small primary"
                      onClick={() => {
                        setFavorites((prev) =>
                          prev.map((x) => (x.word === f.word ? { ...x, note: noteDraft.trim() } : x))
                        );
                        setEditingNote("");
                        flash("Note saved");
                      }}
                    >
                      Save note
                    </button>
                  </div>
                </div>
              ) : (
                f.note && <p className="note-text">{f.note}</p>
              )}
            </li>
          );
        })}
      </ul>
    );
  }

  function renderTranslations(q) {
    const items = translations.filter(
      (t) => !q || t.text.toLowerCase().includes(q) || t.result.toLowerCase().includes(q)
    );
    if (!items.length) {
      return (
        <p className="empty">{translations.length ? "No matches." : "Your translations are saved here."}</p>
      );
    }
    return (
      <>
        <div className="lib-actions">
          <button className="link-btn" onClick={() => setTranslations([])}>
            Clear all translations
          </button>
        </div>
        <ul className="rows">
          {items.map((t) => (
            <li className="tr-row" key={t.id}>
              <div className="tr-row-main">
                <span className="pair-tag">
                  {langOf(t.from).name} → {langOf(t.to).name}
                </span>
                <p className="tr-src">{t.text}</p>
                <p className="tr-out">{t.result}</p>
              </div>
              <div className="tr-row-actions">
                <button
                  className="icon-btn"
                  aria-label="Reuse translation"
                  onClick={() => {
                    setTFrom(t.from);
                    setTTo(t.to);
                    setTInput(t.text);
                    changeTab("translate");
                  }}
                >
                  ↺
                </button>
                <button
                  className="icon-btn"
                  aria-label="Listen"
                  onClick={() => speak(t.result, { lang: langOf(t.to).speech })}
                >
                  ▶
                </button>
                <button
                  className="icon-btn"
                  aria-label="Delete translation"
                  onClick={() => setTranslations((prev) => prev.filter((x) => x.id !== t.id))}
                >
                  ×
                </button>
              </div>
            </li>
          ))}
        </ul>
      </>
    );
  }

  function renderPractice() {
    if (favorites.length === 0) {
      return (
        <>
          <section className="page-head">
            <div className="eyebrow">Practice</div>
            <h1>Flashcards from your words.</h1>
          </section>
          <div className="status" style={{ marginTop: 28 }}>
            <h3>Nothing to practise yet</h3>
            <p>Save words to favorites in the Dictionary, then come back for flashcards.</p>
            <button className="btn primary" onClick={() => changeTab("dictionary")}>
              Go to Dictionary
            </button>
          </div>
        </>
      );
    }

    const total = deck.length;
    const done = index >= total;

    return (
      <>
        <section className="page-head">
          <div className="eyebrow">Practice</div>
          <h1>Recall, then reveal.</h1>
          <p className="lead">Try to remember the meaning first, then check yourself.</p>
        </section>

        {done ? (
          <div className="status" style={{ marginTop: 36 }}>
            <h3>Session complete</h3>
            <p>
              {session.got} remembered · {session.again} to review again
            </p>
            <button className="btn primary" onClick={() => startPractice()}>
              Practise again
            </button>
          </div>
        ) : (
          <section style={{ marginTop: 28 }}>
            <div className="progress">
              <span style={{ width: `${(index / total) * 100}%` }} />
            </div>
            <div className="flash-meta">
              <span>
                Card {index + 1} of {total}
              </span>
              <span>
                {session.got} ✓ · {session.again} ↺
              </span>
            </div>

            <div className="flash-card">
              <p className="eyebrow">Recall</p>
              <h2 className="flash-word">{deck[index]}</h2>
              <p className="muted-line">
                {masteryOf(deck[index]).c} right · {masteryOf(deck[index]).w} missed
              </p>

              {!revealed ? (
                <div className="flash-actions">
                  <button className="btn big primary" onClick={revealCard}>
                    Reveal meaning
                  </button>
                </div>
              ) : (
                <div className="flash-answer">
                  {card?.status === "loading" && <div className="skeleton" style={{ height: 90 }} />}
                  {card?.status === "error" && (
                    <p className="empty">Could not load the meaning. Check your connection and try again.</p>
                  )}
                  {card?.status === "done" && (
                    <>
                      {card.phonetic && <p className="phon">{card.phonetic}</p>}
                      {card.partOfSpeech && <span className="sense-pos">{card.partOfSpeech}</span>}
                      <p className="flash-def">{card.meaning}</p>
                      {card.example && <blockquote className="example">“{card.example}”</blockquote>}
                    </>
                  )}
                  <div className="flash-actions">
                    <button className="btn" onClick={() => speak(deck[index], { lang: "en-US" })}>
                      ▶ Hear it
                    </button>
                    <button className="btn" onClick={() => answer(false)}>
                      Still learning
                    </button>
                    <button className="btn primary" onClick={() => answer(true)}>
                      I knew it
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </>
    );
  }

  return (
    <div className="app">
      <div className="shell">
        <header className="topbar">
          <div className="brand">
            <span className="brand-mark">W</span>
            WordScope
          </div>
          <div className="top-actions">
            <button className="round" onClick={() => setShowShortcuts(true)} aria-label="Keyboard shortcuts">
              ?
            </button>
            <button
              className="round"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              aria-label="Toggle light and dark theme"
            >
              {theme === "dark" ? "☀" : "☾"}
            </button>
          </div>
        </header>

        <nav className="tabs" aria-label="Sections">
          {TABS.map((t) => (
            <button key={t.id} className={`tab ${tab === t.id ? "on" : ""}`} onClick={() => changeTab(t.id)}>
              {t.label}
            </button>
          ))}
        </nav>

        {tab === "dictionary" && renderDictionary()}
        {tab === "translate" && renderTranslate()}
        {tab === "greetings" && renderGreetings()}
        {tab === "library" && renderLibrary()}
        {tab === "practice" && renderPractice()}
      </div>

      {showShortcuts && (
        <div className="modal-back" onClick={() => setShowShortcuts(false)}>
          <div className="modal" role="dialog" aria-label="Keyboard shortcuts" onClick={(e) => e.stopPropagation()}>
            <h3>Keyboard shortcuts</h3>
            <dl className="keys">
              <dt>1 – 5</dt>
              <dd>Switch sections</dd>
              <dt>/</dt>
              <dd>Focus dictionary search</dd>
              <dt>R</dt>
              <dd>Open a random word</dd>
              <dt>?</dt>
              <dd>Show or hide this panel</dd>
              <dt>Esc</dt>
              <dd>Close panels and suggestions</dd>
            </dl>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}