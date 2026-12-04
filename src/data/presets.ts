import type {
  PaceOption,
  SampleScript,
  StyleOption,
  VoicePreset,
  VoicePresetId,
} from "../types/studio";

export const MAX_SCRIPT_CHARS = 30000;

export const VOICE_PRESETS: VoicePreset[] = [
  {
    id: "male-deep",
    title: "Adult Male - Deep & Resonant",
    shortTitle: "Male · Deep",
    genderLabel: "Male",
    weightLabel: "Deep & Authoritative",
    registerLabel: "Low Baritone",
    voiceModelLabel: "Charon",
    summary:
      "Low-pitched, grounded, and authoritative with steady breathing and commanding clarity.",
    idealFor: "Documentaries, trailers, formal narration",
    imageUrl: "/src/assets/images/voice_male_deep_1796360234394.jpg",
    imageAlt:
      "Studio portrait of a mature adult male documentary narrator beside a dark condenser microphone",
    waveformPath:
      "M0 16 C12 16, 16 4, 28 4 C40 4, 44 28, 56 28 C68 28, 72 6, 84 6 C96 6, 100 26, 112 26 C124 26, 128 10, 140 10 C152 10, 156 16, 168 16",
    frequencyRange: "85–145 Hz",
  },
  {
    id: "male-light",
    title: "Adult Male - Light & Conversational",
    shortTitle: "Male · Light",
    genderLabel: "Male",
    weightLabel: "Light & Conversational",
    registerLabel: "Warm Tenor",
    voiceModelLabel: "Puck",
    summary:
      "Warm, relaxed, and natural delivery that sounds approachable and easy to follow.",
    idealFor: "Podcasts, casual narration, educational content",
    imageUrl: "/src/assets/images/voice_male_light_1796360234934.jpg",
    imageAlt:
      "Studio portrait of an approachable adult male podcast narrator speaking into a broadcast mic",
    waveformPath:
      "M0 16 C8 16, 11 9, 18 9 C25 9, 28 23, 35 23 C42 23, 46 7, 54 7 C62 7, 65 24, 72 24 C80 24, 84 10, 92 10 C100 10, 104 22, 112 22 C120 22, 124 9, 132 9 C140 9, 144 20, 152 20 C158 20, 162 16, 168 16",
    frequencyRange: "120–195 Hz",
  },
  {
    id: "female-deep",
    title: "Adult Female - Deep & Mature",
    shortTitle: "Female · Deep",
    genderLabel: "Female",
    weightLabel: "Deep & Mature",
    registerLabel: "Rich Alto",
    voiceModelLabel: "Kore",
    summary:
      "Calm, poised, and resonant across a rich low-to-mid register with refined vocal control.",
    idealFor: "Serious narration, news, dramatic scenes",
    imageUrl: "/src/assets/images/voice_female_deep_1796360235916.jpg",
    imageAlt:
      "Studio portrait of a poised mature adult female news and drama voice artist in a dark booth",
    waveformPath:
      "M0 16 C10 16, 15 6, 25 6 C35 6, 39 25, 49 25 C59 25, 64 5, 74 5 C84 5, 89 27, 99 27 C109 27, 114 8, 124 8 C134 8, 139 23, 149 23 C156 23, 161 16, 168 16",
    frequencyRange: "165–235 Hz",
  },
  {
    id: "female-light",
    title: "Adult Female - Light & Bright",
    shortTitle: "Female · Light",
    genderLabel: "Female",
    weightLabel: "Light & Bright",
    registerLabel: "Bright Mezzo",
    voiceModelLabel: "Aoede",
    summary:
      "Clear, vibrant, and expressive delivery that brings energy and warmth to every line.",
    idealFor: "Friendly guides, lifestyle, lively storytelling",
    imageUrl: "/src/assets/images/voice_female_light_1796360236709.jpg",
    imageAlt:
      "Studio portrait of an expressive adult female voice artist smiling beside a studio microphone",
    waveformPath:
      "M0 16 C6 16, 8 8, 14 8 C20 8, 22 24, 28 24 C34 24, 37 6, 43 6 C49 6, 52 25, 58 25 C64 25, 67 8, 74 8 C81 8, 84 23, 91 23 C98 23, 101 7, 108 7 C115 7, 118 24, 125 24 C132 24, 135 10, 142 10 C149 10, 153 21, 160 21 C164 21, 166 16, 168 16",
    frequencyRange: "205–310 Hz",
  },
];

export const PACE_OPTIONS: PaceOption[] = [
  {
    id: "slow",
    label: "Slow",
    ratioLabel: "0.85×",
    description:
      "Measured, unhurried tempo with wider natural pauses between sentences.",
  },
  {
    id: "normal",
    label: "Normal",
    ratioLabel: "1.0×",
    description:
      "Natural native speaking pace with balanced, effortless rhythm.",
  },
  {
    id: "fast",
    label: "Brisk",
    ratioLabel: "1.15×",
    description:
      "Crisp, energetic tempo while keeping pronunciation clear and sharp.",
  },
];

export const STYLE_OPTIONS: StyleOption[] = [
  {
    id: "natural",
    label: "Natural Everyday",
    description: "Relaxed, authentic flow like everyday native speech.",
  },
  {
    id: "dramatic",
    label: "Storytelling / Dramatic",
    description: "Expressive intonation crafted for compelling narrative arcs.",
  },
  {
    id: "serious",
    label: "Serious & Firm",
    description: "Steady, objective, and authoritative for formal messages.",
  },
  {
    id: "warm",
    label: "Warm & Friendly",
    description: "Gentle, welcoming, and reassuring for listeners.",
  },
];

export const SAMPLE_SCRIPTS: SampleScript[] = [
  {
    id: "en",
    languageLabel: "English",
    nativeName: "English",
    direction: "ltr",
    recommendedVoice: "male-deep",
    recommendedStyle: "natural",
    text: "Every great broadcast begins with a single honest breath. When a voice carries clarity, restraint, and genuine warmth, even the briefest sentence can hold a room in quiet attention.",
  },
  {
    id: "id",
    languageLabel: "Indonesian",
    nativeName: "Bahasa Indonesia",
    direction: "ltr",
    recommendedVoice: "male-deep",
    recommendedStyle: "dramatic",
    text: "Di balik kabut pagi kepulauan Nusantara, ribuan bahasa daerah dan tradisi lisan terus hidup dari satu generasi ke generasi berikutnya. Setiap intonasi menyimpan cerita, sejarah, dan cara pandang manusia terhadap alam di sekitarnya.",
  },
  {
    id: "ja",
    languageLabel: "Japanese",
    nativeName: "日本語",
    direction: "ltr",
    recommendedVoice: "female-light",
    recommendedStyle: "warm",
    text: "静かな夕暮れの東京駅を歩くと、行き交う人々の足音と遠くの電車の響きが、不思議と心地よいリズムを刻んでいます。今日も一日、本当にお疲れさまでした。",
  },
  {
    id: "ko",
    languageLabel: "Korean",
    nativeName: "한국어",
    direction: "ltr",
    recommendedVoice: "male-light",
    recommendedStyle: "natural",
    text: "안녕하세요, 오늘 하루는 어떻게 보내셨나요? 잠시 하던 일을 멈추고 창밖을 바라보며 따뜻한 차 한 잔과 함께 여유로운 시간을 가져 보시기 바랍니다.",
  },
  {
    id: "ar",
    languageLabel: "Arabic",
    nativeName: "العربية",
    direction: "rtl",
    recommendedVoice: "male-deep",
    recommendedStyle: "serious",
    text: "اللغة جسر يربط بين الثقافات ويحفظ ذاكرة الشعوب عبر العصور. وعندما تُنطق الكلمات بوضوح وهدوء، يصل معناها مباشرة إلى القلب والعقل معاً.",
  },
  {
    id: "es",
    languageLabel: "Spanish",
    nativeName: "Español",
    direction: "ltr",
    recommendedVoice: "female-light",
    recommendedStyle: "natural",
    text: "Cuando cae la tarde sobre la plaza principal, el aroma del café recién molido se mezcla con las conversaciones tranquilas de los vecinos que celebran el final de la jornada.",
  },
  {
    id: "fr",
    languageLabel: "French",
    nativeName: "Français",
    direction: "ltr",
    recommendedVoice: "female-deep",
    recommendedStyle: "dramatic",
    text: "Sous la lumière dorée d’un matin d’automne, la ville s’éveille doucement. Chaque rue semble murmurer une histoire ancienne à ceux qui prennent le temps d’écouter.",
  },
  {
    id: "zh",
    languageLabel: "Mandarin",
    nativeName: "中文",
    direction: "ltr",
    recommendedVoice: "male-light",
    recommendedStyle: "warm",
    text: "清晨的第一缕阳光洒在安静的湖面上，微风轻拂，泛起层层涟漪。愿你在这个美好的早晨，带着平静与信心开启新的一天。",
  },
  {
    id: "long",
    languageLabel: "Long (~5 min)",
    nativeName: "Long Documentary (~5 min)",
    direction: "ltr",
    recommendedVoice: "male-deep",
    recommendedStyle: "dramatic",
    text: `Long before printing presses filled libraries or digital networks circled the globe, the human voice served as civilization's primary archive. Across coastal harbors, mountain passes, and quiet evening hearths, history survived through breath, cadence, and carefully timed silence. A single story could travel a thousand miles and remain recognizable for centuries because its rhythm made it impossible to forget.

During the great age of maritime navigation, sailors rarely relied on charts alone. They carried oral maps passed down from experienced captains—descriptions of shifting currents, sudden reef lines, the scent of rain drifting off distant islands, and the exact way coastal winds dropped just before dawn. Every port held its own dialect and melody, yet one unspoken rule united them all: speaking clearly and without haste was the highest sign of respect for the listener.

When we listen to a compelling recording today, that ancient sensitivity awakens almost immediately. The human ear is extraordinarily attuned to authenticity. Within two seconds, a listener can distinguish between words read mechanically off a screen and sentences delivered with genuine comprehension. A gentle lift before an unexpected fact, a measured pause after a complex claim, or a slight softening at the close of a paragraph transforms raw information into a story that stays with us.

Inside modern broadcast studios, seasoned documentary narrators often spend more time marking up a script than recording it. With pencil in hand, they underline pivotal nouns, draw tiny slashes where a quiet breath belongs, and note where the pace should open up or slow down. Their guiding principle is remarkably simple: a long narration should feel like a thoughtfully paced journey, never like an endless conveyer belt of identical sentences.

Imagine watching a fifteen-minute film about cloud forests in the Andes, or about master shipbuilders working with hand tools along a northern fjord. If the narrator delivers every paragraph at the exact same volume, pitch, and tempo from the opening title to the final credits, viewers begin to drift away by minute three. When the voice instead slows down to mirror morning fog drifting across a valley, and tightens subtly as storm clouds gather on the horizon, the audience feels as though they are standing inside the frame.

Producing long-form audio across multiple languages introduces an even finer layer of craft. Moving gracefully between English, Indonesian, Japanese, Arabic, Spanish, French, Korean, or Mandarin requires far more than swapping vocabulary. Each language carries its own internal music: distinct patterns of syllable weight, vowel length, consonant crispness, and conversational phrasing. Natural speech emerges only when a script is voiced the way an educated native speaker actually speaks in everyday life.

In education, journalism, and cultural preservation, the quality of long-form narration has an immediate, practical impact. Students listening to recorded lectures on a train retain difficult concepts far more easily when phrasing is crisp and pauses leave room for thought. International newsrooms, museum curators designing multilingual audio guides, and independent researchers sharing findings across borders all depend on voices that stay poised and engaging from the first minute to the last.

Modern speech synthesis has dramatically shortened production timelines that once required weeks of studio booking and editing. Yet speed should never come at the expense of cohesion. A five-minute or fifteen-minute script still needs to be divided thoughtfully along real paragraph and sentence boundaries rather than sliced bluntly mid-thought. Done carefully, every transition lands seamlessly, vocal warmth and register stay locked throughout, and the finished work exports as a single uninterrupted audio file.

Notice how much of a great recording lives in details listeners rarely name outright. A brief breath after a comma gives the mind space to absorb a new detail. A slightly wider silence between paragraphs signals a shift in perspective without requiring extra filler words. Even the choice of speaking pace—measured and contemplative, natural and conversational, or brisk for tight executive briefings—quietly shapes how trustworthy a message feels.

Today, anyone with a field report, training module, documentary essay, or chapter of fiction can turn written pages into clear, lifelike audio. Researchers can publish accessible briefings in their collaborators' native languages. Authors can test the flow of a newly drafted chapter simply by listening from start to finish, because awkward phrasing often reveals itself only when spoken aloud.

In the end, no matter how sophisticated our studio tools become, the purpose of narration remains unchanged: building an honest bridge between writer and listener. When every word is spoken faithfully as written—without translation, omission, or uninvited commentary—trust forms naturally. From the very first breath to the final period, a steady, natural voice still commands attention like nothing else.`,
    textId: `Di antara dua samudra luas dan ribuan pulau yang membentang sepanjang garis khatulistiwa, suara telah lama menjadi cara paling jujur bagi manusia Nusantara untuk menjaga ingatan. Jauh sebelum huruf dicetak di atas kertas atau disimpan di dalam ruang digital, sejarah diwariskan melalui napas, irama bicara, dan jeda yang sengaja dibiarkan menggantung di tengah malam.

Pada masa pelayaran rempah, para nakhoda membaca arah angin bukan hanya dari bintang di langit, melainkan juga dari kisah-kisah lisan yang dituturkan para tetua di pesisir. Dari Ternate hingga Makassar, dari Banda hingga Barus, setiap pelabuhan memiliki dialek, tempo, dan cara menyapa yang berbeda. Namun di balik keragaman bunyi itu, ada kesepakatan tak tertulis bahwa berbicara dengan tenang dan jelas adalah tanda penghormatan kepada lawan bicara.

Ketika kita mendengarkan rekaman suara yang baik hari ini, sensasi yang sama sebenarnya kembali hadir. Telinga manusia sangat peka terhadap keaslian. Kita dapat langsung membedakan mana kalimat yang sekadar dibaca secara datar dan mana kalimat yang benar-benar dipahami maknanya. Penekanan halus pada satu kata kunci, sedikit penurunan nada di akhir paragraf, atau jeda singkat sebelum fakta penting dapat mengubah informasi biasa menjadi cerita yang membekas lama.

Di ruang studio modern, para narator dokumenter sering menghabiskan waktu lebih banyak untuk menandai naskah daripada waktu merekamnya sendiri. Mereka memberi tanda di mana harus menarik napas, kalimat mana yang memerlukan bobot lebih dalam, serta bagian mana yang sebaiknya mengalir lebih ringan agar pendengar tidak merasa lelah. Prinsip utamanya sederhana: narasi panjang harus memiliki ritme seperti perjalanan, bukan seperti barisan angka yang bergerak tanpa henti.

Bayangkan sebuah film dokumenter berdurasi lima belas menit tentang kehidupan di pegunungan tinggi Papua atau tentang para perajin tenun ikat di pedalaman Flores. Jika seluruh naskah dibacakan dengan volume dan kecepatan yang identik dari menit pertama hingga akhir, perhatian penonton akan memudar pada menit ketiga. Sebaliknya, ketika suara mampu melambat di saat menggambarkan kabut pagi yang turun perlahan, lalu menguat saat menceritakan keteguhan warga menjaga adat mereka, pendengar akan merasa seolah ikut berdiri di tempat yang sama.

Tantangan lain dalam produksi audio multibahasa adalah menjaga karakter suara agar tetap utuh saat berpindah dari satu bahasa ke bahasa lainnya. Seorang pembicara berbahasa Indonesia yang beralih ke bahasa Inggris, Jepang, Arab, atau Prancis tidak cukup hanya mengganti kosakata. Setiap bahasa membawa melodi alami, pola tekanan suku kata, serta panjang bunyi vokal yang khas. Pelafalan yang alami lahir ketika teks dibaca persis sebagaimana penutur aslinya berbicara dalam kehidupan sehari-hari.

Dalam dunia pendidikan dan jurnalisme, kualitas pembacaan naskah panjang memiliki dampak yang sangat nyata. Pelajar yang menyimak materi audio saat menempuh perjalanan pulang dapat memahami konsep rumit dengan lebih mudah bila artikulasinya jernih dan jeda antarkalimatnya lapang. Begitu pula pembaca berita internasional, pengelola museum yang menyiapkan panduan audio bagi wisatawan mancanegara, serta kreator konten yang ingin menjangkau audiens lintas negara tanpa kehilangan kehangatan pesan aslinya.

Seiring berkembangnya teknologi sintesis suara, proses yang dahulu membutuhkan jadwal rekaman berhari-hari kini dapat diselesaikan dengan jauh lebih ringkas. Namun kecepatan tidak seharusnya mengorbankan ketelitian. Naskah yang panjang tetap perlu dibagi secara cerdas mengikuti batas paragraf dan kalimat yang wajar, bukan dipotong di tengah gagasan. Dengan cara itu, sambungan antarbagian terdengar mulus, warna suara tetap konsisten dari awal hingga akhir, dan seluruh rekaman menyatu menjadi satu berkas audio utuh yang siap digunakan.

Di balik setiap rekaman yang terdengar mudah dan mengalir, selalu ada perhatian pada hal-hal kecil yang jarang disadari pendengar. Jeda sepersekian detik setelah tanda koma memberi ruang bagi otak untuk mencerna informasi baru. Transisi antarparagraf yang sedikit lebih lapang menandai perpindahan topik tanpa harus dijelaskan dengan kata tambahan. Bahkan pilihan kecepatan bicara—apakah pelan dan kontemplatif, wajar seperti percakapan harian, atau sigap untuk ringkasan berita—turut menentukan suasana hati orang yang mendengarkannya.

Kini, siapa pun yang memiliki gagasan, riset, modul pembelajaran, atau karya sastra dapat mengubah tulisan panjang menjadi pengalaman dengar yang nyaman. Seorang peneliti dapat membagikan ringkasan temuannya dalam beberapa bahasa kepada mitra internasional. Seorang penulis dapat menguji irama bab novelnya dengan mendengarkannya langsung dari awal hingga akhir, karena sering kali kalimat yang terasa kaku baru benar-benar terlihat ketika diucapkan dengan suara lantang.

Pada akhirnya, sebaik apa pun perangkat yang kita pakai, tujuan utama dari sebuah narasi tetaplah sama: membangun jembatan antara penulis dan pendengar. Ketika sebuah kalimat diucapkan tepat seperti yang dituliskan—tanpa ditambah, tanpa dikurangi, dan tanpa diubah maknanya—di situlah kepercayaan terbentuk. Dari jeda pertama hingga titik terakhir, suara yang jujur akan selalu menemukan jalannya menuju perhatian manusia.`,
  },
];

export function getVoicePreset(id: VoicePresetId): VoicePreset {
  return VOICE_PRESETS.find((v) => v.id === id) ?? VOICE_PRESETS[0];
}

export function detectLanguageHint(text: string): {
  langKey: string | null;
  direction: "ltr" | "rtl";
} {
  const cleaned = text.trim();
  if (!cleaned) {
    return { langKey: null, direction: "ltr" };
  }

  // Script-based instant detection
  if (/[\u0600-\u06FF\u0750-\u077F]/.test(cleaned)) {
    return { langKey: "Arabic", direction: "rtl" };
  }
  if (/[\u0590-\u05FF]/.test(cleaned)) {
    return { langKey: "Hebrew", direction: "rtl" };
  }
  if (/[\u3040-\u309F\u30A0-\u30FF]/.test(cleaned)) {
    return { langKey: "Japanese", direction: "ltr" };
  }
  if (/[\uAC00-\uD7AF\u1100-\u11FF]/.test(cleaned)) {
    return { langKey: "Korean", direction: "ltr" };
  }
  if (/[\u4E00-\u9FFF]/.test(cleaned)) {
    return { langKey: "Mandarin", direction: "ltr" };
  }
  if (/[\u0400-\u04FF]/.test(cleaned)) {
    return { langKey: "Russian", direction: "ltr" };
  }
  if (/[\u0E00-\u0E7F]/.test(cleaned)) {
    return { langKey: "Thai", direction: "ltr" };
  }
  if (/[\u0900-\u097F]/.test(cleaned)) {
    return { langKey: "Hindi", direction: "ltr" };
  }

  // Lightweight Latin-script heuristic hint (Gemini performs authoritative detection server-side)
  const lower = ` ${cleaned.toLowerCase().replace(/[.,!?;:"'()[\]{}—–-]/g, " ")} `;
  const scores: Record<string, number> = {
    Indonesian: 0,
    English: 0,
    Spanish: 0,
    French: 0,
    German: 0,
  };

  const countHits = (words: string[]) =>
    words.reduce((acc, w) => acc + (lower.includes(` ${w} `) ? 1 : 0), 0);

  scores.Indonesian += countHits([
    "yang",
    "dan",
    "di",
    "dari",
    "untuk",
    "dengan",
    "pada",
    "adalah",
    "ini",
    "itu",
    "ke",
    "atau",
    "tidak",
    "dalam",
    "setiap",
    "juga",
    "akan",
    "oleh",
    "kita",
    "mereka",
  ]);
  scores.English += countHits([
    "the",
    "and",
    "of",
    "to",
    "in",
    "is",
    "with",
    "that",
    "for",
    "when",
    "every",
    "this",
    "you",
    "are",
    "from",
    "have",
    "not",
  ]);
  scores.Spanish += countHits([
    "el",
    "la",
    "los",
    "las",
    "de",
    "del",
    "que",
    "con",
    "por",
    "para",
    "una",
    "sobre",
    "cuando",
    "entre",
    "pero",
  ]);
  if (/[ñ¿¡áéíóú]/i.test(cleaned)) scores.Spanish += 2;

  scores.French += countHits([
    "le",
    "la",
    "les",
    "des",
    "une",
    "dans",
    "pour",
    "avec",
    "sous",
    "sur",
    "qui",
    "que",
    "est",
    "chaque",
    "ceux",
    "mais",
  ]);
  if (/[àâçéèêëîïôùûüœ]/i.test(cleaned)) scores.French += 2;

  scores.German += countHits([
    "der",
    "die",
    "das",
    "und",
    "ist",
    "nicht",
    "mit",
    "ein",
    "eine",
    "für",
    "auf",
    "den",
    "von",
  ]);
  if (/[äöüß]/i.test(cleaned)) scores.German += 2;

  let bestLang: string | null = null;
  let bestScore = 0;
  for (const [lang, score] of Object.entries(scores)) {
    if (score > bestScore) {
      bestScore = score;
      bestLang = lang;
    }
  }

  return {
    langKey: bestScore >= 2 ? bestLang : null,
    direction: "ltr",
  };
}

export function estimateReadingSeconds(
  text: string,
  pace: "slow" | "normal" | "fast"
): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;

  // Separate CJK characters (~4.1 chars/s normal) from alphabetic/abjad scripts
  const cjkChars = (
    cleaned.match(/[\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/g) ?? []
  ).length;
  const nonCjk = cleaned
    .replace(/[\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/g, " ")
    .trim();
  const words = nonCjk ? nonCjk.split(/\s+/).length : 0;
  const nonCjkVisibleChars = nonCjk.replace(/\s+/g, "").length;

  // Blend word-based (~2.35 words/s) and character-based (~13.8 chars/s) estimates
  // so languages with longer words stay accurate on 5+ min scripts
  const latinByWords = words / 2.35;
  const latinByChars = nonCjkVisibleChars / 13.8;
  const latinSeconds =
    words > 0 ? latinByWords * 0.6 + latinByChars * 0.4 : 0;

  // Add natural breathing/pause allowance for sentence endings and paragraph breaks
  const sentenceBreaks = (cleaned.match(/[.!?…？！。؟]+(?=\s|$)/g) ?? [])
    .length;
  const paragraphBreaks = Math.max(
    0,
    cleaned.split(/\n\s*\n+/).filter((p) => p.trim().length > 0).length - 1
  );
  const pauseOverhead = sentenceBreaks * 0.28 + paragraphBreaks * 0.45;

  const baseSeconds = cjkChars / 4.1 + latinSeconds + pauseOverhead;
  const factor = pace === "slow" ? 1.24 : pace === "fast" ? 0.84 : 1.0;
  return Math.max(1, Math.round(baseSeconds * factor));
}
