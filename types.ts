export enum Season {
  Spring = 'spring',
  Summer = 'summer',
  Autumn = 'autumn',
  Winter = 'winter'
}

export interface ImageUpload {
  file: File | null;
  previewUrl: string | null;
  base64: string | null;
}

export interface TryOnState {
  loading: boolean;
  error: string | null;
  resultImage: string | null;
}
