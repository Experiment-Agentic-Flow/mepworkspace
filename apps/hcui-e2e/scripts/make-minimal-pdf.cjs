/*
 * One-shot helper: writes a minimal valid single-page PDF to
 * `src/Assets/drawings/foundation-grid.pdf` so the Drawing.seed.spec.ts
 * has a PDF asset to upload. The PDF is intentionally trivial — a
 * blank Letter-sized page with a tiny "foundation grid" text label
 * just so the file passes the seed's >100-byte sanity check and any
 * downstream conversion service's PDF parser.
 *
 * This file is NOT a build artefact — it's a developer convenience
 * to unblock first-time setup of HON-38503's seed. Not invoked from
 * any test or CI flow. Run:
 *
 *     node apps/hcui-e2e/scripts/make-minimal-pdf.cjs
 */
const fs = require("fs");
const path = require("path");

const target = path.resolve(
  __dirname,
  "..",
  "src",
  "Assets",
  "drawings",
  "foundation-grid.pdf"
);

// Each PDF object's byte offset must be tracked so the xref table
// can point at it exactly. We build the body section by section,
// recording offsets as we go.
const objects = [
  // 1: catalog
  "<< /Type /Catalog /Pages 2 0 R >>",
  // 2: pages
  "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
  // 3: page (Letter: 612 x 792 points)
  "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
];

// 4: content stream
const contentStream = "BT /F1 24 Tf 72 720 Td (foundation grid) Tj ET";
objects.push(
  `<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream`
);

// 5: font
objects.push(
  "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"
);

const header = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";

const parts = [header];
let offset = Buffer.byteLength(header, "binary");
const xrefOffsets = [];

objects.forEach((body, i) => {
  xrefOffsets.push(offset);
  const obj = `${i + 1} 0 obj\n${body}\nendobj\n`;
  parts.push(obj);
  offset += Buffer.byteLength(obj, "binary");
});

const xrefStart = offset;
let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
xrefOffsets.forEach((o) => {
  xref += `${o.toString().padStart(10, "0")} 00000 n \n`;
});
parts.push(xref);

const trailer =
  `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\n` +
  `startxref\n${xrefStart}\n%%EOF\n`;
parts.push(trailer);

const bytes = Buffer.concat(parts.map((p) => Buffer.from(p, "binary")));
fs.writeFileSync(target, bytes);
console.log(
  `Wrote ${bytes.length} bytes to ${target}\n` +
    `(Letter page, single line of text "foundation grid", Helvetica 24pt)`
);
