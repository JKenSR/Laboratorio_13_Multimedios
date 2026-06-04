#!/usr/bin/env node
import { parseArgs, styleText } from "node:util";
import { readFile, writeFile } from "node:fs/promises";
import { argv, exit } from "node:process";

// ── Ayuda ────────────────────────────────────────────────────────────────────

const USAGE = `
${styleText(["bold", "cyan"], "analizar.js")} — Analizador de archivos de texto

${styleText("yellow", "USO:")}
  node analizar.js --file <ruta>  [--output <ruta>]
  node analizar.js -f <ruta>      [-o <ruta>]

${styleText("yellow", "OPCIONES:")}
  ${styleText("green", "-f, --file   <ruta>")}   Ruta del archivo de texto a analizar  (obligatorio)
  ${styleText("green", "-o, --output <ruta>")}   Ruta donde guardar el resumen          (opcional)
  ${styleText("green", "-h, --help")}            Muestra este mensaje y finaliza

${styleText("yellow", "EJEMPLOS:")}
  node analizar.js --file texto.txt
  node analizar.js -f texto.txt -o resumen.txt
`;

function mostrarAyuda() {
  console.log(USAGE);
  exit(0);
}

// ── Parseo de argumentos ─────────────────────────────────────────────────────

const args = argv.slice(2);

const options = {
  file:   { type: "string",  short: "f" },
  output: { type: "string",  short: "o" },
  help:   { type: "boolean", short: "h" },
};

let values;
try {
  ({ values } = parseArgs({ args, options, strict: true }));
} catch (err) {
  console.error(styleText("red", `Error de parámetros: ${err.message}`));
  console.log(USAGE);
  exit(1); // Terminación con error por parámetros inválidos
}

// --help o sin --file → mostrar ayuda y salir sin error
if (values.help || !values.file) {
  mostrarAyuda();
}

// ── Lectura del archivo ──────────────────────────────────────────────────────

let contenido;
try {
  contenido = await readFile(values.file, { encoding: "utf-8" });
} catch (err) {
  console.error(
    styleText(["bgRed", "white"], " ERROR ") +
    styleText("red", ` No se pudo leer "${values.file}": ${err.message}`)
  );
  exit(1);
}

// ── Análisis ─────────────────────────────────────────────────────────────────

// Soporta saltos de línea LF (\n) y CRLF (\r\n) de forma limpia
const lineas     = contenido === "" ? 0 : contenido.split(/\r?\n/).length;
const palabras   = contenido.trim() === "" ? 0 : contenido.trim().split(/\s+/).length;
const caracteres = contenido.length;

// ── Salida coloreada en consola ───────────────────────────────────────────────

console.log();
console.log(
  styleText(["bold", "cyan"], "📄 Análisis de: ") +
  styleText(["bold", "white"], values.file)
);
console.log(styleText("cyan", "─".repeat(40)));

console.log(
  styleText("yellow", "  Líneas    : ") +
  styleText(["bold", "white"], String(lineas))
);
console.log(
  styleText("yellow", "  Palabras  : ") +
  styleText(["bold", "white"], String(palabras))
);
console.log(
  styleText("yellow", "  Caracteres: ") +
  styleText(["bold", "white"], String(caracteres))
);

console.log(styleText("cyan", "─".repeat(40)));
console.log(styleText(["green", "italic"], "  ✔ Análisis completado"));
console.log();

// ── Escritura del resumen (opcional) ─────────────────────────────────────────

if (values.output) {
  const resumen =
    `Análisis de: ${values.file}\n` +
    `Fecha      : ${new Date().toLocaleString("es-ES")}\n` +
    `${"─".repeat(40)}\n` +
    `Líneas     : ${lineas}\n` +
    `Palabras   : ${palabras}\n` +
    `Caracteres : ${caracteres}\n`;

  try {
    await writeFile(values.output, resumen, { encoding: "utf-8" });
    console.log(
      styleText(["bgGreen", "black"], " GUARDADO ") +
      styleText("green", ` Resumen escrito en "${values.output}"`)
    );
    console.log();
  } catch (err) {
    console.error(
      styleText(["bgRed", "white"], " ERROR ") +
      styleText("red", ` No se pudo escribir "${values.output}": ${err.message}`)
    );
    exit(1);
  }
}