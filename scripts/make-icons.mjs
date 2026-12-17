// 앱 아이콘(PNG)을 만든다. 모양이나 색을 바꾸면 `node scripts/make-icons.mjs`로 다시 만든다.
// 색은 디자인 토큰 color/primary(#3182F6)와 같은 값이다. (이미지 안에서는 토큰 이름을 쓸 수 없어 값으로 적는다)
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const PRIMARY = "#3182F6";

// 앱 안의 노트 아이콘(public/icons/note.svg, 22×22) 모양을 흰색으로 크게 그린다.
// 가장자리까지 꽉 채운 정사각형이다. iOS와 안드로이드가 알아서 모서리를 둥글게 깎는다.
// 모양은 가운데 80% 원 안에 들어와서 둥근 아이콘으로 깎여도 잘리지 않는다.
const svg = (size) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="${PRIMARY}"/>
  <g transform="translate(256 256) scale(20) translate(-11.46 -11)" fill="none" stroke="#FFFFFF"
     stroke-width="1.83333" stroke-linecap="round" stroke-linejoin="round">
    <path d="M6.41667 3.66667H12.8333L16.5 7.33333V18.3333H6.41667V3.66667Z"/>
    <path d="M12.8333 3.66667V7.33333H16.5M9.16667 11H13.75M9.16667 14.6667H13.75"/>
  </g>
</svg>`;

const targets = [
  ["public/icons/icon-192.png", 192],
  ["public/icons/icon-512.png", 512],
  ["public/apple-touch-icon.png", 180],
];

await mkdir("public/icons", { recursive: true });
for (const [file, size] of targets) {
  await sharp(Buffer.from(svg(size))).png().toFile(file);
  console.log("만듦:", file, `${size}×${size}`);
}
