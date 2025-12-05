import { Translations } from './types';

export const TEXTS: Record<string, Translations> = {
  en: {
    chooseNumber: "Choose a number",
    youPicked: "You picked number",
    holdHand: "Please hold the magician's hand",
    start: "Start",
    next: "Next",
    tapToReveal: "Tap your number",
    thisIsYourNumber: "This is your number"
  },
  zh: {
    chooseNumber: "选择一个数字",
    youPicked: "你选择了数字",
    holdHand: "请握住魔术师的手",
    start: "开始",
    next: "下一步",
    tapToReveal: "点击你的数字",
    thisIsYourNumber: "这是你的数字"
  },
  th: {
    chooseNumber: "เลือกตัวเลข",
    youPicked: "คุณเลือกหมายเลข",
    holdHand: "กรุณาจับมือมายากล",
    start: "เริ่ม",
    next: "ต่อไป",
    tapToReveal: "แตะหมายเลขของคุณ",
    thisIsYourNumber: "นี่คือหมายเลขของคุณ"
  },
  vi: {
    chooseNumber: "Chọn một số",
    youPicked: "Bạn đã chọn số",
    holdHand: "Hãy nắm tay ảo thuật gia",
    start: "Bắt đầu",
    next: "Tiếp theo",
    tapToReveal: "Nhấn vào số của bạn",
    thisIsYourNumber: "Đây là số của bạn"
  }
};

export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'zh', label: '中文' },
  { code: 'th', label: 'ไทย' },
  { code: 'vi', label: 'Tiếng Việt' },
];

// Grid Configuration
export const GRID_COLS = 9;
export const TOTAL_NUMBERS = 99;