const PALETTE = [
  '#fde047', // yellow
  '#fca5a5', // red
  '#93c5fd', // blue
  '#a7f3d0', // green
  '#c4b5fd', // purple
  '#fdba74', // orange
  '#f9a8d4', // pink
  '#67e8f9', // cyan
];

export function getNicknameColor(nickname) {
  let hash = 0;
  for (let i = 0; i < nickname.length; i++) {
    hash = nickname.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % PALETTE.length;
  return PALETTE[index];
}
