import type {
  DeliveryStyle,
  SpeakingPace,
  VoicePresetId,
} from "../types/studio";

export type UiLocale = "en" | "id";

export interface LocalizedVoiceCopy {
  title: string;
  shortTitle: string;
  genderLabel: string;
  weightLabel: string;
  registerLabel: string;
  summary: string;
  idealFor: string;
  imageAlt: string;
}

export interface LocalizedPaceCopy {
  label: string;
  description: string;
}

export interface LocalizedStyleCopy {
  label: string;
  description: string;
}

export interface UiCopy {
  htmlLang: string;
  numberLocale: string;
  pageTitle: string;
  navAriaLabel: string;
  navStudio: string;
  navVoices: string;
  navSamples: string;
  navHistory: (count: number) => string;
  langToggleAriaLabel: string;
  topBarGenerate: string;
  topBarProcessing: string;
  topBarMerging: string;
  topBarPartProgress: (current: number, total: number) => string;

  heroTitle: string;
  heroSubtitle: string;
  heroMetaAutoDetect: string;
  heroMetaVerbatim: string;
  heroMetaWav: string;

  workspaceAriaLabel: string;
  scriptLabel: string;
  copyBtn: string;
  copiedBtn: string;
  clearBtn: string;
  samplesPrefix: string;
  scriptPlaceholder: string;
  charsCounter: (count: string, max: string) => string;
  wordsCounter: (count: string) => string;
  autoPartsLabel: (count: number) => string;
  estimatedDurationPrefix: string;
  longFormHint: string;
  shortFormHint: string;
  shortcutHint: string;

  activeVoiceHeading: string;
  viewVoiceDetails: string;
  quickVoiceAriaLabel: string;
  paceHeading: string;
  paceAriaLabel: string;
  styleHeading: string;
  styleAriaLabel: string;

  generateBtn: string;
  generateBtnMulti: (count: number) => string;
  generatingBtn: string;
  mergingBtn: string;
  processingPartBtn: (current: number, total: number) => string;
  multiPartNote: (count: number) => string;
  verbatimNote: string;

  voicesSectionTitle: string;
  voicesSectionSubtitle: string;
  selectedLabel: string;
  voiceGroupAriaLabel: string;
  voiceActive: string;
  voiceSelected: string;
  voiceSelect: string;

  playerHeading: string;
  partsMergedLabel: (count: number) => string;
  synthesizingSingleTitle: string;
  synthesizingSingleDesc: string;
  synthesizingPartTitle: (current: number, total: number) => string;
  synthesizingPartDesc: (done: string, total: string) => string;
  mergingPartsTitle: (total: number) => string;
  mergingPartsDesc: string;
  partCounter: (current: number, total: number) => string;
  partsTotalCounter: (total: number) => string;
  cancelBtn: string;
  errorTitle: string;
  retryBtn: string;
  emptyPlayerTitle: string;
  emptyPlayerDesc: string;
  playAria: string;
  pauseAria: string;
  progressAria: string;
  progressValueText: (current: string, total: string) => string;
  replayBtn: string;
  muteAria: string;
  unmuteAria: string;
  mutedLabel: string;
  soundOnLabel: string;
  downloadWavBtn: string;

  historyTitle: string;
  historySubtitle: string;
  clearHistoryBtn: string;
  historyEmptyTitle: string;
  historyEmptyDesc: string;
  historyReplayAria: (preview: string) => string;
  historyPartsLabel: (count: number) => string;
  loadScriptBtn: string;
  downloadWavAria: string;
  deleteHistoryAria: string;

  footerCopyright: string;
  footerLanguages: string;

  errEmptyText: string;
  errTextTooLong: (max: string) => string;
  errGeneric: string;
  errIncompleteAudio: string;
  errConnection: string;
  errChunkFailed: (part: number, total: number, detail: string) => string;
  errCodes: Record<string, string>;

  detectAuto: string;
  detectLangAuto: (langKey: string) => string;

  sampleLabels: Record<string, string>;
  voices: Record<VoicePresetId, LocalizedVoiceCopy>;
  paces: Record<SpeakingPace, LocalizedPaceCopy>;
  styles: Record<DeliveryStyle, LocalizedStyleCopy>;
}

const LANGUAGE_NAMES_EN: Record<string, string> = {
  Arabic: "Arabic",
  Hebrew: "Hebrew",
  Japanese: "Japanese",
  Korean: "Korean",
  Mandarin: "Mandarin",
  Russian: "Russian / Cyrillic",
  Thai: "Thai",
  Hindi: "Hindi",
  Indonesian: "Indonesian",
  English: "English",
  Spanish: "Spanish",
  French: "French",
  German: "German",
  Multilingual: "Multilingual",
};

const LANGUAGE_NAMES_ID: Record<string, string> = {
  Arabic: "Arab",
  Hebrew: "Ibrani",
  Japanese: "Jepang",
  Korean: "Korea",
  Mandarin: "Mandarin",
  Russian: "Rusia / Kiril",
  Thai: "Thai",
  Hindi: "Hindi",
  Indonesian: "Indonesia",
  English: "Inggris",
  Spanish: "Spanyol",
  French: "Prancis",
  German: "Jerman",
  Multilingual: "Multibahasa",
};

export const UI_COPY: Record<UiLocale, UiCopy> = {
  en: {
    htmlLang: "en",
    numberLocale: "en-US",
    pageTitle: "UIPM Translator — Multilingual Voice Studio",
    navAriaLabel: "Main navigation",
    navStudio: "Studio",
    navVoices: "Voice Presets",
    navSamples: "Sample Scripts",
    navHistory: (count) => (count > 0 ? `History (${count})` : "History"),
    langToggleAriaLabel: "Switch interface language",
    topBarGenerate: "Generate Voice",
    topBarProcessing: "Processing...",
    topBarMerging: "Merging...",
    topBarPartProgress: (c, t) => `Part ${c}/${t}...`,

    heroTitle: "Multilingual Voice Studio",
    heroSubtitle:
      "Type or paste a script in any language. The language is detected automatically and spoken verbatim with natural native phrasing, word stress, and breathing cadence.",
    heroMetaAutoDetect: "Auto language detection",
    heroMetaVerbatim: "Strict verbatim reading",
    heroMetaWav: "24 kHz WAV",

    workspaceAriaLabel: "Script editor and voice controls",
    scriptLabel: "Script",
    copyBtn: "Copy",
    copiedBtn: "Copied",
    clearBtn: "Clear Text",
    samplesPrefix: "Samples:",
    scriptPlaceholder:
      "Type or paste your script here in English, Indonesian, Japanese, Korean, Arabic, Spanish, French, Mandarin, or any other language...",
    charsCounter: (count, max) => `${count} / ${max} characters`,
    wordsCounter: (count) => `${count} words`,
    autoPartsLabel: (count) => `${count} auto parts`,
    estimatedDurationPrefix: "Est. duration:",
    longFormHint:
      "Long scripts split cleanly by paragraph/sentence (~500–700 chars) and merge into a single .WAV file.",
    shortFormHint:
      "Supports 5+ minute narrations up to 30,000 characters without cutting off.",
    shortcutHint: "Press Ctrl / ⌘ + Enter to generate",

    activeVoiceHeading: "Active Voice Preset",
    viewVoiceDetails: "View profiles",
    quickVoiceAriaLabel: "Quick voice preset selector",
    paceHeading: "Speaking Pace",
    paceAriaLabel: "Speaking pace",
    styleHeading: "Delivery Style",
    styleAriaLabel: "Delivery style",

    generateBtn: "Generate Voice",
    generateBtnMulti: (count) => `Generate Voice (${count} Parts)`,
    generatingBtn: "Generating Voice...",
    mergingBtn: "Merging Audio...",
    processingPartBtn: (c, t) => `Processing part ${c} of ${t}...`,
    multiPartNote: (count) =>
      `All ${count} parts will be processed sequentially with the exact same voice, pace, and delivery style, then merged into one continuous .WAV file.`,
    verbatimNote:
      "Scripts are read strictly word-for-word with no translation, summarization, or added greetings.",

    voicesSectionTitle: "Adult Voice Presets",
    voicesSectionSubtitle:
      "Four distinct vocal profiles crafted for documentaries, podcasts, news broadcasts, and friendly narration across languages.",
    selectedLabel: "Selected:",
    voiceGroupAriaLabel: "Select adult voice preset",
    voiceActive: "Active",
    voiceSelected: "Selected",
    voiceSelect: "Select",

    playerHeading: "Audio Output",
    partsMergedLabel: (count) => `${count} parts merged`,
    synthesizingSingleTitle: "Synthesizing native voice...",
    synthesizingSingleDesc:
      "Detecting language automatically, shaping natural pauses, and rendering WAV audio.",
    synthesizingPartTitle: (c, t) => `Processing part ${c} of ${t}...`,
    synthesizingPartDesc: (done, total) =>
      `Maintaining consistent voice, pace, and native delivery (${done} / ${total} characters completed).`,
    mergingPartsTitle: (total) => `Merging ${total} audio parts...`,
    mergingPartsDesc:
      "Combining all segments into a single seamless, continuous .WAV file.",
    partCounter: (c, t) => `Part ${c} / ${t}`,
    partsTotalCounter: (t) => `${t} / ${t} parts`,
    cancelBtn: "Cancel",
    errorTitle: "Audio Generation Failed",
    retryBtn: "Try Again",
    emptyPlayerTitle: "No audio generated yet",
    emptyPlayerDesc:
      "Choose a voice preset, adjust pace and delivery style, then click Generate Voice to listen or download a .WAV file.",
    playAria: "Play audio",
    pauseAria: "Pause audio",
    progressAria: "Audio playback progress",
    progressValueText: (cur, tot) => `${cur} of ${tot}`,
    replayBtn: "Replay",
    muteAria: "Mute audio",
    unmuteAria: "Unmute audio",
    mutedLabel: "Muted",
    soundOnLabel: "Sound On",
    downloadWavBtn: "Download Audio (.WAV)",

    historyTitle: "Session History",
    historySubtitle:
      "Generated audio clips stay temporarily in your browser while this page remains open.",
    clearHistoryBtn: "Clear History",
    historyEmptyTitle: "No clips in this session yet.",
    historyEmptyDesc:
      "Every voice clip you generate will appear here so you can replay, compare, reload the script, or download it again as .WAV.",
    historyReplayAria: (preview) => `Replay audio: ${preview}`,
    historyPartsLabel: (count) => `${count} parts`,
    loadScriptBtn: "Load Script",
    downloadWavAria: "Download WAV file",
    deleteHistoryAria: "Delete history item",

    footerCopyright: "© 2026 UIPM Translator",
    footerLanguages:
      "Supports English, Indonesian, Japanese, Korean, Arabic, Spanish, French, Mandarin, and more.",

    errEmptyText: "Please enter or paste a script before generating voice.",
    errTextTooLong: (max) =>
      `Script length exceeds the maximum limit of ${max} characters.`,
    errGeneric:
      "Unable to generate audio right now. Please try again in a moment.",
    errIncompleteAudio:
      "Received incomplete audio data. Please click Generate Voice to try again.",
    errConnection: "A network error occurred while generating audio.",
    errChunkFailed: (part, total, detail) =>
      `Failed on part ${part} of ${total}: ${detail}`,
    errCodes: {
      MISSING_API_KEY:
        "The Gemini API key is not configured on the server. Please check Settings > Secrets.",
      EMPTY_TEXT: "Please enter or paste a script before generating voice.",
      TEXT_TOO_LONG: "Script chunk exceeds the per-request character limit.",
      INVALID_VOICE: "The selected voice preset is not recognized.",
      INVALID_PACE: "The selected speaking pace is invalid.",
      INVALID_STYLE: "The selected delivery style is invalid.",
      EMPTY_AUDIO:
        "No audio data was returned for this script. Check the text or try again shortly.",
      AUTH_ERROR:
        "The Gemini API key is invalid or lacks permission. Please verify your key in Settings > Secrets.",
      QUOTA_EXCEEDED:
        "Audio generation quota reached temporarily. Please wait a moment or switch to a billing-enabled key in Settings > Secrets.",
      MODEL_NOT_FOUND:
        "The speech synthesis model was not found or is unavailable for this account.",
      INVALID_REQUEST:
        "The script or voice settings could not be processed. Ensure the input contains valid text.",
      SYNTHESIS_FAILED:
        "Failed to generate audio right now. Please check your connection and try again.",
    },

    detectAuto: "Auto-detect",
    detectLangAuto: (key) => `${LANGUAGE_NAMES_EN[key] ?? key} (Auto)`,

    sampleLabels: {
      en: "English",
      id: "Indonesian",
      ja: "Japanese",
      ko: "Korean",
      ar: "Arabic",
      es: "Spanish",
      fr: "French",
      zh: "Mandarin",
      long: "Long (~5 min)",
    },

    voices: {
      "male-deep": {
        title: "Adult Male - Deep & Resonant",
        shortTitle: "Male · Deep",
        genderLabel: "Male",
        weightLabel: "Deep & Authoritative",
        registerLabel: "Low Baritone",
        summary:
          "Low-pitched, grounded, and authoritative with steady breathing and commanding clarity.",
        idealFor: "Documentaries, trailers, formal narration",
        imageAlt:
          "Studio portrait of a mature adult male documentary narrator beside a dark condenser microphone",
      },
      "male-light": {
        title: "Adult Male - Light & Conversational",
        shortTitle: "Male · Light",
        genderLabel: "Male",
        weightLabel: "Light & Conversational",
        registerLabel: "Warm Tenor",
        summary:
          "Warm, relaxed, and natural delivery that sounds approachable and easy to follow.",
        idealFor: "Podcasts, casual narration, educational content",
        imageAlt:
          "Studio portrait of an approachable adult male podcast narrator speaking into a broadcast mic",
      },
      "female-deep": {
        title: "Adult Female - Deep & Mature",
        shortTitle: "Female · Deep",
        genderLabel: "Female",
        weightLabel: "Deep & Mature",
        registerLabel: "Rich Alto",
        summary:
          "Calm, poised, and resonant across a rich low-to-mid register with refined vocal control.",
        idealFor: "Serious narration, news, dramatic scenes",
        imageAlt:
          "Studio portrait of a poised mature adult female news and drama voice artist in a dark booth",
      },
      "female-light": {
        title: "Adult Female - Light & Bright",
        shortTitle: "Female · Light",
        genderLabel: "Female",
        weightLabel: "Light & Bright",
        registerLabel: "Bright Mezzo",
        summary:
          "Clear, vibrant, and expressive delivery that brings energy and warmth to every line.",
        idealFor: "Friendly guides, lifestyle, lively storytelling",
        imageAlt:
          "Studio portrait of an expressive adult female voice artist smiling beside a studio microphone",
      },
    },

    paces: {
      slow: {
        label: "Slow",
        description:
          "Measured, unhurried tempo with wider natural pauses between sentences.",
      },
      normal: {
        label: "Normal",
        description:
          "Natural native speaking pace with balanced, effortless rhythm.",
      },
      fast: {
        label: "Brisk",
        description:
          "Crisp, energetic tempo while keeping pronunciation clear and sharp.",
      },
    },

    styles: {
      natural: {
        label: "Natural Everyday",
        description: "Relaxed, authentic flow like everyday native speech.",
      },
      dramatic: {
        label: "Storytelling / Dramatic",
        description: "Expressive intonation crafted for compelling narrative arcs.",
      },
      serious: {
        label: "Serious & Firm",
        description: "Steady, objective, and authoritative for formal messages.",
      },
      warm: {
        label: "Warm & Friendly",
        description: "Gentle, welcoming, and reassuring for listeners.",
      },
    },
  },

  id: {
    htmlLang: "id",
    numberLocale: "id-ID",
    pageTitle: "UIPM Translator — Studio Suara Multibahasa",
    navAriaLabel: "Navigasi utama",
    navStudio: "Studio",
    navVoices: "Karakter Suara",
    navSamples: "Contoh Naskah",
    navHistory: (count) => (count > 0 ? `Riwayat (${count})` : "Riwayat"),
    langToggleAriaLabel: "Ubah bahasa antarmuka",
    topBarGenerate: "Buat Suara",
    topBarProcessing: "Memproses...",
    topBarMerging: "Menggabungkan...",
    topBarPartProgress: (c, t) => `Bagian ${c}/${t}...`,

    heroTitle: "Studio Suara Multibahasa",
    heroSubtitle:
      "Tulis atau tempel naskah dalam bahasa apa pun. Bahasa dikenali otomatis dan dibacakan persis sesuai teks dengan intonasi, tekanan kata, serta jeda napas penutur asli.",
    heroMetaAutoDetect: "Deteksi bahasa otomatis",
    heroMetaVerbatim: "Pembacaan persis naskah",
    heroMetaWav: "WAV 24 kHz",

    workspaceAriaLabel: "Ruang kerja naskah dan pengaturan suara",
    scriptLabel: "Naskah",
    copyBtn: "Salin",
    copiedBtn: "Tersalin",
    clearBtn: "Hapus Teks",
    samplesPrefix: "Contoh:",
    scriptPlaceholder:
      "Ketik atau tempel naskah di sini dalam bahasa Inggris, Indonesia, Jepang, Korea, Arab, Spanyol, Prancis, Mandarin, atau bahasa lainnya...",
    charsCounter: (count, max) => `${count} / ${max} karakter`,
    wordsCounter: (count) => `${count} kata`,
    autoPartsLabel: (count) => `${count} bagian otomatis`,
    estimatedDurationPrefix: "Estimasi durasi:",
    longFormHint:
      "Naskah panjang dipisah per paragraf/kalimat (~500–700 karakter) lalu digabung menjadi satu berkas .WAV.",
    shortFormHint:
      "Mendukung narasi panjang 5+ menit hingga 30.000 karakter tanpa terpotong.",
    shortcutHint: "Tekan Ctrl / ⌘ + Enter untuk membuat suara",

    activeVoiceHeading: "Karakter Suara Aktif",
    viewVoiceDetails: "Lihat detail profil",
    quickVoiceAriaLabel: "Pintasan pilih suara",
    paceHeading: "Kecepatan Bicara",
    paceAriaLabel: "Kecepatan bicara",
    styleHeading: "Gaya Penyampaian",
    styleAriaLabel: "Gaya penyampaian suara",

    generateBtn: "Buat Suara",
    generateBtnMulti: (count) => `Buat Suara (${count} Bagian)`,
    generatingBtn: "Membuat Suara...",
    mergingBtn: "Menggabungkan Audio...",
    processingPartBtn: (c, t) => `Memproses bagian ${c} dari ${t}...`,
    multiPartNote: (count) =>
      `Semua ${count} bagian akan diproses berurutan dengan karakter suara, tempo, dan gaya yang sama, lalu digabung menjadi satu audio .WAV utuh.`,
    verbatimNote:
      "Naskah dibacakan persis kata demi kata tanpa diterjemahkan, diringkas, atau ditambah kalimat pembuka maupun penutup.",

    voicesSectionTitle: "Pilihan Karakter Suara Dewasa",
    voicesSectionSubtitle:
      "Empat profil vokal berbeda untuk kebutuhan dokumenter, podcast, berita, hingga narasi ramah dalam berbagai bahasa.",
    selectedLabel: "Terpilih:",
    voiceGroupAriaLabel: "Pilih karakter suara dewasa",
    voiceActive: "Aktif",
    voiceSelected: "Terpilih",
    voiceSelect: "Pilih",

    playerHeading: "Pemutar Audio Hasil",
    partsMergedLabel: (count) => `${count} bagian digabung`,
    synthesizingSingleTitle: "Menyintesis suara penutur asli...",
    synthesizingSingleDesc:
      "Mendeteksi bahasa secara otomatis, mengatur jeda napas, dan menyusun audio WAV.",
    synthesizingPartTitle: (c, t) => `Memproses bagian ${c} dari ${t}...`,
    synthesizingPartDesc: (done, total) =>
      `Menjaga karakter suara, tempo, dan gaya bicara tetap konsisten (${done} / ${total} karakter selesai).`,
    mergingPartsTitle: (total) => `Menggabungkan ${total} bagian audio...`,
    mergingPartsDesc:
      "Menyatukan semua potongan menjadi satu berkas .WAV yang mulus dan kontinu.",
    partCounter: (c, t) => `Bagian ${c} / ${t}`,
    partsTotalCounter: (t) => `${t} / ${t} bagian`,
    cancelBtn: "Batalkan",
    errorTitle: "Gagal Membuat Audio",
    retryBtn: "Coba Lagi",
    emptyPlayerTitle: "Belum ada audio yang dibuat",
    emptyPlayerDesc:
      "Pilih karakter suara, atur tempo dan gaya, lalu tekan Buat Suara untuk memutar atau mengunduh berkas WAV.",
    playAria: "Putar audio",
    pauseAria: "Jeda audio",
    progressAria: "Progres pemutaran audio",
    progressValueText: (cur, tot) => `${cur} dari ${tot}`,
    replayBtn: "Ulangi",
    muteAria: "Bisukan suara",
    unmuteAria: "Nyalakan suara",
    mutedLabel: "Dibisukan",
    soundOnLabel: "Suara Aktif",
    downloadWavBtn: "Unduh Audio (.WAV)",

    historyTitle: "Riwayat Sesi Ini",
    historySubtitle:
      "Rekaman audio sementara tersimpan di peramban selama halaman ini terbuka.",
    clearHistoryBtn: "Bersihkan Riwayat",
    historyEmptyTitle: "Belum ada riwayat audio pada sesi ini.",
    historyEmptyDesc:
      "Setiap suara yang Anda hasilkan akan muncul di sini agar mudah diputar ulang, dibandingkan, dimuat kembali, atau diunduh sebagai berkas .WAV.",
    historyReplayAria: (preview) => `Putar ulang audio: ${preview}`,
    historyPartsLabel: (count) => `${count} bagian`,
    loadScriptBtn: "Muat Naskah",
    downloadWavAria: "Unduh berkas WAV",
    deleteHistoryAria: "Hapus item riwayat",

    footerCopyright: "© 2026 UIPM Translator",
    footerLanguages:
      "Mendukung Inggris, Indonesia, Jepang, Korea, Arab, Spanyol, Prancis, Mandarin, dan bahasa lainnya.",

    errEmptyText:
      "Masukkan atau tempel naskah terlebih dahulu sebelum membuat suara.",
    errTextTooLong: (max) =>
      `Panjang naskah melebihi batas maksimum ${max} karakter.`,
    errGeneric:
      "Gagal membuat audio saat ini. Silakan coba kembali beberapa saat lagi.",
    errIncompleteAudio:
      "Data audio yang diterima tidak lengkap. Silakan tekan Buat Suara kembali.",
    errConnection: "Terjadi kendala koneksi saat membuat audio.",
    errChunkFailed: (part, total, detail) =>
      `Gagal pada bagian ${part} dari ${total}: ${detail}`,
    errCodes: {
      MISSING_API_KEY:
        "Kunci API Gemini belum terpasang pada server. Silakan atur melalui Settings > Secrets.",
      EMPTY_TEXT:
        "Masukkan atau tempel naskah terlebih dahulu sebelum membuat suara.",
      TEXT_TOO_LONG: "Potongan naskah melebihi batas karakter per permintaan.",
      INVALID_VOICE: "Karakter suara yang dipilih tidak dikenali.",
      INVALID_PACE: "Pilihan kecepatan bicara tidak valid.",
      INVALID_STYLE: "Pilihan gaya penyampaian tidak valid.",
      EMPTY_AUDIO:
        "Layanan suara tidak mengembalikan data audio untuk naskah tersebut. Periksa teks atau ulangi sebentar lagi.",
      AUTH_ERROR:
        "Kunci API Gemini tidak valid atau belum memiliki izin akses. Silakan periksa di Settings > Secrets.",
      QUOTA_EXCEEDED:
        "Batas kuota permintaan audio tercapai untuk sementara. Tunggu sebentar atau gunakan kunci API berbayar di Settings > Secrets.",
      MODEL_NOT_FOUND:
        "Model sintesis suara tidak ditemukan atau belum tersedia untuk akun ini.",
      INVALID_REQUEST:
        "Format naskah atau parameter suara tidak dapat diproses. Pastikan naskah berisi teks yang valid.",
      SYNTHESIS_FAILED:
        "Gagal membuat audio saat ini. Periksa koneksi Anda lalu coba tekan Buat Suara kembali.",
    },

    detectAuto: "Deteksi otomatis",
    detectLangAuto: (key) => `${LANGUAGE_NAMES_ID[key] ?? key} (Otomatis)`,

    sampleLabels: {
      en: "Inggris",
      id: "Indonesia",
      ja: "Jepang",
      ko: "Korea",
      ar: "Arab",
      es: "Spanyol",
      fr: "Prancis",
      zh: "Mandarin",
      long: "Narasi ±5 Mnt",
    },

    voices: {
      "male-deep": {
        title: "Laki-laki Dewasa - Berat",
        shortTitle: "Pria · Berat",
        genderLabel: "Laki-laki",
        weightLabel: "Berat & Berwibawa",
        registerLabel: "Bariton Rendah",
        summary:
          "Resonansi rendah, mantap, dan berwibawa dengan jeda napas tenang serta artikulasi tegas.",
        idealFor: "Dokumenter, trailer, narasi formal",
        imageAlt:
          "Potret narator laki-laki dewasa di ruang studio akustik gelap dengan mikrofon kondensor",
      },
      "male-light": {
        title: "Laki-laki Dewasa - Ringan",
        shortTitle: "Pria · Ringan",
        genderLabel: "Laki-laki",
        weightLabel: "Ringan & Percakapan",
        registerLabel: "Tenor Hangat",
        summary:
          "Hangat, santai, dan mengalir alami layaknya obrolan langsung yang akrab dan mudah diikuti.",
        idealFor: "Podcast, narasi santai, konten edukasi",
        imageAlt:
          "Potret pembawa acara podcast laki-laki dewasa berbicara di depan mikrofon studio",
      },
      "female-deep": {
        title: "Wanita Dewasa - Berat",
        shortTitle: "Wanita · Berat",
        genderLabel: "Wanita",
        weightLabel: "Berat & Matang",
        registerLabel: "Alto Dalam",
        summary:
          "Tenang, berkarakter, dan kaya pada register rendah ke menengah dengan kontrol intonasi matang.",
        idealFor: "Narasi serius, berita, adegan dramatis",
        imageAlt:
          "Potret pembaca berita wanita dewasa matang di studio rekaman gelap dengan pencahayaan hangat",
      },
      "female-light": {
        title: "Wanita Dewasa - Ringan",
        shortTitle: "Wanita · Ringan",
        genderLabel: "Wanita",
        weightLabel: "Ringan & Cerah",
        registerLabel: "Mezzo Cerah",
        summary:
          "Jernih, cerah, dan ekspresif dengan pengucapan lincah yang menghidupkan setiap kalimat.",
        idealFor: "Panduan ramah, gaya hidup, penceritaan",
        imageAlt:
          "Potret pengisi suara wanita dewasa ekspresif tersenyum di samping mikrofon studio",
      },
    },

    paces: {
      slow: {
        label: "Lambat",
        description:
          "Tempo pelan dan tenang dengan jeda kalimat lebih lapang.",
      },
      normal: {
        label: "Normal",
        description:
          "Tempo penutur asli yang wajar, nyaman, dan proporsional.",
      },
      fast: {
        label: "Cepat",
        description:
          "Tempo sigap dan dinamis dengan artikulasi tetap tajam.",
      },
    },

    styles: {
      natural: {
        label: "Natural Sehari-hari",
        description: "Luwes, santai, dan otentik seperti percakapan nyata.",
      },
      dramatic: {
        label: "Dramatis / Bercerita",
        description: "Intonasi ekspresif untuk alur cerita yang menggugah.",
      },
      serious: {
        label: "Serius & Tegas",
        description: "Lugas, objektif, dan berwibawa untuk pesan resmi.",
      },
      warm: {
        label: "Hangat & Ramah",
        description: "Lembut, bersahabat, dan menenangkan pendengar.",
      },
    },
  },
};

export function formatEstimatedDuration(
  totalSeconds: number,
  locale: UiLocale
): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) {
    return locale === "id" ? "0 detik" : "0 sec";
  }
  const rounded = Math.round(totalSeconds);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;

  if (locale === "id") {
    if (mins === 0) return `± ${secs} detik`;
    if (secs === 0) return `± ${mins} menit`;
    return `± ${mins} menit ${secs} detik`;
  }

  if (mins === 0) return `~${secs} sec`;
  if (secs === 0) return `~${mins} min`;
  return `~${mins} min ${secs} sec`;
}
