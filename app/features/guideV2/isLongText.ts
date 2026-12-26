// about six lines on a phone, so what is hidden is always worth a tap
const maxShortWidth = 260;

/** Chinese, Japanese and Korean characters take the space of two latin ones */
const wideCharacterRegex =
  /[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uff00-\uff60]/g;

export const isLongText = (text: string) =>
  text.length + (text.match(wideCharacterRegex)?.length ?? 0) > maxShortWidth;
