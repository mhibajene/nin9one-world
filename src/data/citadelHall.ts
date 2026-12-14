// Keep the passage fixed while moving the far wall and visitor stop together.
export const hallStart = -8;
export const hallLength = 96;
export const hallEnd = hallStart - hallLength;
export const hallCentre = hallStart - hallLength / 2;
export const hallStop = hallEnd + 42;
export const hallHeight = 68;
export const hallBays = Array.from({ length: 9 }, (_, i) => hallStart - 5 - 10 * i);
export const aisleWidth = 5;
