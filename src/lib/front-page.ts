import { type awardFor, CROWN } from "#/lib/awards";
import type { Story } from "#/lib/settings";

const WIDTH = 1200;
const MARGIN = 72;
const INK = "#212529";
const CRIMSON = "#d80054";
const LINE = "#cbdcf0";

const headline = (size: number) => `850 condensed ${size}px "Archivo Variable", sans-serif`;
const text = (size: number, weight = 400) => `${weight} ${size}px "Inter Variable", sans-serif`;

function wrap(context: CanvasRenderingContext2D, words: string[], width: number) {
  const lines: string[] = [];
  for (const word of words) {
    const longer = `${lines.at(-1)} ${word}`;
    if (lines.length > 0 && context.measureText(longer).width <= width) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

/** Draws the front page as a picture that the player can keep. */
export async function drawFrontPage(award: ReturnType<typeof awardFor>, score: number, stories: Story[]) {
  const image = new Image();
  image.src = award.image;
  await Promise.all([
    image.decode(),
    ...[headline(40), text(24), text(24, 600)].map((font) => document.fonts.load(font)),
  ]);

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser cannot draw the picture.");

  const gap = 40;
  const column = (WIDTH - MARGIN * 2 - gap * 2) / 3;
  // The room on the right is where a slipped line goes.
  context.font = headline(38);
  const columns = stories.map((story) => ({ ...story, lines: wrap(context, story.text.split(" "), column - 21) }));
  const tallest = Math.max(...columns.map(({ lines }) => lines.length));

  canvas.width = WIDTH;
  canvas.height = 540 + tallest * 42 + 130;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);

  const write = (value: string, x: number, y: number, font: string, color = INK) => {
    context.font = font;
    context.fillStyle = color;
    context.fillText(value, x, y);
    return context.measureText(value).width;
  };

  const width = write("Mis", MARGIN, 190, headline(170));
  write("print", MARGIN + width, 207, headline(170), CRIMSON);
  context.textAlign = "right";
  write(String(score), WIDTH - MARGIN, 165, headline(76));
  write("of 1000 points", WIDTH - MARGIN, 203, text(26), "#59636e");
  context.textAlign = "left";
  context.fillStyle = INK;
  context.fillRect(MARGIN, 262, WIDTH - MARGIN * 2, 8);

  const isIcon = award.image === "/icon.png";
  if (isIcon) context.drawImage(image, MARGIN, 315, 130, 130);
  else {
    const size = image.naturalWidth;
    const { height, left, top, width } = CROWN;
    context.drawImage(image, left * size, top * size, width * size, height * size, MARGIN, 315, 198, 130);
  }
  write(award.title, MARGIN + (isIcon ? 170 : 240), 400, headline(62));

  context.fillStyle = LINE;
  context.fillRect(MARGIN, 490, WIDTH - MARGIN * 2, 2);
  for (const [index, { lines, ...story }] of columns.entries()) {
    const x = MARGIN + index * (column + gap);
    for (const [line, value] of lines.entries()) {
      const slipped = !story.caught && line === Math.floor(lines.length / 2);
      write(value, x + (slipped ? 21 : 0), 560 + line * 42, headline(38));
    }
    write(verdict(story), x, 560 + lines.length * 42 + 10, text(23, 600), story.caught ? "#146c43" : CRIMSON);
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The picture is empty."))), "image/png");
  });
}

/** Starts with the answer, so a shared picture never passes a fake headline off as real. */
export const verdict = ({ answer, caught }: Story) =>
  `${answer}. ${caught ? "You caught this one." : "This one got past you."}`;
