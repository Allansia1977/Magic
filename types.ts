export enum Stage {
  COVER = 'COVER',
  SELECTION = 'SELECTION',
  CONFIRMATION = 'CONFIRMATION',
  MAGIC_REVEAL = 'MAGIC_REVEAL',
}

export interface GridCell {
  value: number;
  isChosen: boolean;
  id: string; // Unique ID for key
}

export type Language = 'en' | 'zh' | 'th' | 'vi';

export interface Translations {
  chooseNumber: string;
  youPicked: string;
  holdHand: string;
  start: string;
  next: string;
  tapToReveal: string; // Internal instruction or unused
  thisIsYourNumber: string;
}