// Inside The Label: swatch.js (p5.js)
// Draws a woven "fabric swatch" for the chosen brand.
//   - Concrete evidence = tight, straight, deeply coloured threads.
//   - Vague words      = loose, pale threads that wobble and fray off the edge.
// The more vague the brand's language, the more threadbare its fabric looks.
//
// Built from my Week 3 "Color in Sound" sketch, which used
//   map(rms, 0, 0.25, 100, 280, true)   to turn volume into circle size, and
//   sin(frameCount * ...)                to make things wobble.
// Here map() turns the vagueness score into how loose the threads are.

let swatchBrand = null;   // set by app.js when a brand is chosen
let looseThreads = [];    // true/false for each thread: is it loose?
const THREADS = 22;       // threads in each direction

function setup() {
  const canvas = createCanvas(340, 340);
  canvas.parent('swatch');
  colorMode(HSB, 360, 100, 100, 100);
}

// Called from app.js. We only remember the brand here; draw() works out the
// threads, because p5 might not have finished starting up yet.
function setSwatchBrand(brand) {
  swatchBrand = brand;
  looseThreads = [];
}

// Decide which threads are loose. randomSeed() makes it the same every time
// for the same brand, so a brand always gets the same fabric.
function chooseLooseThreads() {
  randomSeed(swatchBrand.brand.length * 97 + swatchBrand.vagueness_score);
  const share = swatchBrand.vagueness_score / 100;
  for (let i = 0; i < THREADS * 2; i++) {
    looseThreads.push(random() < share);
  }
}

function draw() {
  clear();
  if (!swatchBrand) { return; }
  if (looseThreads.length === 0) { chooseLooseThreads(); }

  // Colour from sentiment: cooler blue-green for neutral text, warmer for upbeat text
  const hue = map(swatchBrand.sentiment, 0.05, 0.3, 170, 20, true);
  // How far loose threads wobble: more vague = looser (Color in Sound's map() idea)
  const wobble = map(swatchBrand.vagueness_score, 0, 100, 2, 12, true);
  const t = frameCount * 0.03;

  const margin = 40;
  const gap = (width - margin * 2) / (THREADS - 1);

  // Warp threads (vertical) first, then weft threads (horizontal) on top
  for (let i = 0; i < THREADS; i++) {
    drawThread(margin + i * gap, true, looseThreads[i], hue, wobble, t, i);
  }
  for (let i = 0; i < THREADS; i++) {
    drawThread(margin + i * gap, false, looseThreads[THREADS + i], hue, wobble, t, i + 50);
  }

  // Fake the over-under weave: at every other crossing, redraw a short piece of
  // the tight vertical thread on top of the horizontal one
  for (let i = 0; i < THREADS; i++) {
    if (looseThreads[i]) { continue; }
    for (let j = 0; j < THREADS; j++) {
      if ((i + j) % 2 === 0) {
        stroke(hue, 70, 45, 100);
        strokeWeight(5);
        const x = margin + i * gap;
        const y = margin + j * gap;
        line(x, y - 3, x, y + 3);
      }
    }
  }
}

function drawThread(pos, vertical, loose, hue, wobble, t, seed) {
  noFill();
  if (!loose) {
    // Tight thread: straight and strong
    stroke(hue, 70, 45, 100);
    strokeWeight(5);
    if (vertical) { line(pos, 30, pos, height - 30); }
    else { line(30, pos, width - 30, pos); }
    return;
  }

  // Loose thread: pale, thin, wavy, and it runs past the edge like a frayed end
  stroke(hue, 25, 85, 80);
  strokeWeight(2.5);
  beginShape();
  for (let s = 10; s <= width + 30; s += 8) {
    const offset = sin(t + s * 0.05 + seed) * wobble * (s / width + 0.3);
    if (vertical) { vertex(pos + offset, s); }
    else { vertex(s, pos + offset); }
  }
  endShape();

  // A few loose fibres at the end
  for (let f = 0; f < 3; f++) {
    const drift = sin(t * 1.3 + seed + f) * wobble * 1.5;
    if (vertical) { line(pos, height - 20, pos + drift + (f - 1) * 4, height - 4); }
    else { line(width - 20, pos, width - 4, pos + drift + (f - 1) * 4); }
  }
}
