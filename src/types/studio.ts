export type VoicePresetId =
  | "male-deep"
  | "male-light"
  | "female-deep"
  | "female-light";

export type SpeakingPace = "slow" | "normal" | "fast";

export type DeliveryStyle = "natural" | "dramatic" | "serious" | "warm";

export interface VoicePreset {
  id: VoicePresetId;
  title: string;
  shortTitle: string;
  genderLabel: string;
  weightLabel: string;
  registerLabel: string;
  voiceModelLabel: string;
  summary: string;
  idealFor: string;
  imageUrl: string;
  imageAlt: string;
  waveformPath: string;
  frequencyRange: string;
}

export interface PaceOption {
  id: SpeakingPace;
  label: string;
  ratioLabel: string;
  description: string;
}

export interface StyleOption {
  id: DeliveryStyle;
  label: string;
  description: string;
}

export interface SampleScript {
  id: string;
  languageLabel: string;
  nativeName: string;
  direction: "ltr" | "rtl";
  recommendedVoice: VoicePresetId;
  recommendedStyle: DeliveryStyle;
  text: string;
  textId?: string;
}

export interface GeneratedAudioClip {
  id: string;
  text: string;
  languageHint: string;
  voicePresetId: VoicePresetId;
  voiceTitle: string;
  voiceShortTitle: string;
  voiceEngineName: string;
  pace: SpeakingPace;
  paceLabel: string;
  style: DeliveryStyle;
  styleLabel: string;
  audioUrl: string;
  durationSeconds: number;
  sizeBytes: number;
  createdAt: number;
  peaks: number[];
  chunkCount: number;
}

export interface ChunkGenerationProgress {
  currentChunk: number;
  totalChunks: number;
  phase: "synthesizing" | "merging";
  completedChars: number;
  totalChars: number;
}
