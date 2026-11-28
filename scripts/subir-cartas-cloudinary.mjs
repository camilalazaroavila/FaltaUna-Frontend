#!/usr/bin/env node
/**
 * Script de un solo uso para subir las 24 ilustraciones de cartas de Falta Una a Cloudinary.
 *
 * Utiliza la API REST oficial de Cloudinary con firma SHA-1 sin dependencias externas
 * (usa módulos nativos de Node.js: fs, path, crypto, fetch).
 *
 * Idempotencia:
 * Configurado con `overwrite: true` y `public_id` determinista (`faltauna/cartas/{nombre}`),
 * por lo que volver a ejecutarlo actualiza el asset existente sin duplicar registros.
 *
 * Uso:
 *   CLOUDINARY_CLOUD_NAME="tu_cloud" CLOUDINARY_API_KEY="tu_key" CLOUDINARY_API_SECRET="tu_secret" node scripts/subir-cartas-cloudinary.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

// Las 24 cartas con su nombre normalizado de archivo (sin extensión)
export const CARTAS_FALTA_UNA = [
  '5-minutos-mas',
  'amor-al-mazo',
  'bajon-hamburguesa',
  'buenos-dias',
  'buscando-wi-fi',
  'disciplina-gym',
  'en-mi-cabeza',
  'existo-y-alcanza',
  'fan-de-los-sobres',
  'jaime-banana',
  'jaime-gamer',
  'manana-otro-dia',
  'modo-dev',
  'nao-nao',
  'ojo-de-coleccionista',
  'papas-fritas',
  'plata-y-verguenza',
  're-piolita',
  'six-de-mi-seven',
  'skibidi-no',
  'somos-falta',
  'soy-unico',
  'te-de-burbujas',
  'zapas-facheras',
];

export const CARPETA_CLOUDINARY = 'faltauna/cartas';
export const TRANSFORMACION_SUGERIDA = 'f_auto,q_auto,w_600,c_limit';

/**
 * Genera la firma SHA-1 para la API de subida de Cloudinary.
 * Los parámetros a firmar deben ordenarse alfabéticamente (excluyendo file, api_key, cloud_name).
 */
export function generarFirma(params, apiSecret) {
  const query = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  return crypto.createHash('sha1').update(`${query}${apiSecret}`).digest('hex');
}

/**
 * Construye la URL pública determinista de Cloudinary.
 */
export function construirUrlCloudinary(cloudName, publicId, transformacion = TRANSFORMACION_SUGERIDA) {
  const tr = transformacion ? `${transformacion}/` : '';
  return `https://res.cloudinary.com/${cloudName}/image/upload/${tr}${CARPETA_CLOUDINARY}/${publicId}`;
}

/**
 * Ubica el archivo .webp de la carta en assets-fuente/ o en public/.
 */
export function obtenerRutaArchivo(nombre) {
  const rutaFuente = path.join(REPO_ROOT, 'assets-fuente', 'gatito', `${nombre}.webp`);
  if (fs.existsSync(rutaFuente)) {
    return rutaFuente;
  }
  const rutaPublic = path.join(REPO_ROOT, 'frontend', 'public', 'imagenes', 'gatito', `${nombre}.webp`);
  if (fs.existsSync(rutaPublic)) {
    return rutaPublic;
  }
  return null;
}

/**
 * Sube una carta individual a Cloudinary mediante su endpoint REST multipart.
 */
export async function subirCarta({ cloudName, apiKey, apiSecret, nombre, dryRun = false }) {
  const ruta = obtenerRutaArchivo(nombre);
  if (!ruta) {
    throw new Error(`No se encontró el archivo de imagen para la carta: ${nombre}`);
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const paramsParaFirma = {
    folder: CARPETA_CLOUDINARY,
    overwrite: 'true',
    public_id: nombre,
    timestamp: String(timestamp),
  };

  const signature = generarFirma(paramsParaFirma, apiSecret);
  const urlEsperada = construirUrlCloudinary(cloudName, nombre);

  if (dryRun) {
    return {
      nombre,
      status: 'simulado',
      url: urlEsperada,
      archivo: ruta,
    };
  }

  const fileBuffer = fs.readFileSync(ruta);
  const blob = new Blob([fileBuffer], { type: 'image/webp' });

  const formData = new FormData();
  formData.append('file', blob, `${nombre}.webp`);
  formData.append('api_key', apiKey);
  formData.append('timestamp', String(timestamp));
  formData.append('folder', CARPETA_CLOUDINARY);
  formData.append('public_id', nombre);
  formData.append('overwrite', 'true');
  formData.append('signature', signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
  const res = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`Error ${res.status} al subir ${nombre}: ${errorBody}`);
  }

  const json = await res.json();
  return {
    nombre,
    status: 'ok',
    secureUrl: json.secure_url,
    urlCalculada: urlEsperada,
    publicId: json.public_id,
    bytes: json.bytes,
  };
}

/**
 * Función principal CLI.
 */
export async function main() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD;
  const apiKey = process.env.CLOUDINARY_API_KEY || process.env.CLOUDINARY_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET || process.env.CLOUDINARY_SECRET;
  const dryRun = process.argv.includes('--dry-run');

  if (!cloudName || !apiKey || !apiSecret) {
    console.error('\n❌ Error: Faltan variables de entorno requeridas para conectar a Cloudinary.');
    console.error('\nDebes definir las siguientes variables antes de ejecutar:');
    console.error('  CLOUDINARY_CLOUD_NAME : Nombre de la nube (ej. jxop1kfa)');
    console.error('  CLOUDINARY_API_KEY    : API Key');
    console.error('  CLOUDINARY_API_SECRET : API Secret');
    console.error('\nEjemplo de ejecución:');
    console.error('  CLOUDINARY_CLOUD_NAME="mi_cloud" CLOUDINARY_API_KEY="123" CLOUDINARY_API_SECRET="abc" node scripts/subir-cartas-cloudinary.mjs\n');
    console.error('O probá con simulación sin credenciales:');
    console.error('  CLOUDINARY_CLOUD_NAME="demo" CLOUDINARY_API_KEY="1" CLOUDINARY_API_SECRET="1" node scripts/subir-cartas-cloudinary.mjs --dry-run\n');
    process.exit(1);
  }

  console.log(`\n🚀 Iniciando subida de ${CARTAS_FALTA_UNA.length} cartas a Cloudinary`);
  console.log(`   Nube: ${cloudName}`);
  console.log(`   Carpeta destino: ${CARPETA_CLOUDINARY}`);
  console.log(`   Modo: ${dryRun ? 'SIMULACIÓN (--dry-run)' : 'SUBIDA REAL'}\n`);

  const resultados = [];
  for (let i = 0; i < CARTAS_FALTA_UNA.length; i++) {
    const nombre = CARTAS_FALTA_UNA[i];
    process.stdout.write(`[${i + 1}/${CARTAS_FALTA_UNA.length}] Subiendo "${nombre}"... `);
    try {
      const res = await subirCarta({ cloudName, apiKey, apiSecret, nombre, dryRun });
      console.log(`✅ OK (${res.bytes ? `${(res.bytes / 1024).toFixed(1)} KB` : 'simulado'})`);
      resultados.push(res);
    } catch (err) {
      console.log(`❌ ERROR: ${err.message}`);
      process.exit(1);
    }
  }

  console.log('\n🎉 ¡Proceso finalizado con éxito!');
  console.log(`Se procesaron ${resultados.length} cartas en total.\n`);
  console.log('URLs calculadas deterministas:');
  resultados.slice(0, 3).forEach((r) => console.log(`  - ${r.nombre}: ${r.urlCalculada || r.url}`));
  console.log('  ... (21 más)\n');
}

// Ejecutar solo si es invocado directamente
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error('Fallo fatal:', err);
    process.exit(1);
  });
}
