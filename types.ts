export interface TranslationPair {
  original: string;
  translated: string;
}

export interface AnalysisResult {
  pairs: TranslationPair[];
  designNotes: string;
  detectedSourceLang: string;
  targetLang: string;
}

export enum ImageSize {
  SIZE_1K = '1K',
  SIZE_2K = '2K',
  SIZE_4K = '4K',
}

export enum AspectRatio {
  SQUARE = '1:1',
  PORTRAIT = '3:4',
  LANDSCAPE = '4:3',
  WIDE = '16:9',
  TALL = '9:16',
}

export interface GenerationConfig {
  size: ImageSize;
  aspectRatio: AspectRatio;
}