// Arma la demo que se abre con doble clic en demo/index.html, sin Node ni XAMPP.
// Uso: npm run demo
//
// Por qué hace falta armarla: al abrir un archivo con doble clic, el navegador bloquea los módulos
// de JavaScript (import/export) y las fuentes, y no hay ningún servidor que atienda /api. Entonces:
// 1. Junta todo el JavaScript de public/js en un solo archivo común (demo/app.js), cambiando api.js
//    por api-local.js, que le habla al "servidor" que corre en el navegador.
// 2. Mete las fuentes adentro del CSS (demo/styles.css).
// 3. Copia el video, el póster y el logo de public/media a demo/media, así la carpeta demo funciona sola
//    (se puede abrir con doble clic, copiar a cualquier lado o publicar en Netlify).
// 4. Copia el index.html apuntando a esos archivos.
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');
const bcrypt = require('bcryptjs');
const { USUARIOS_DE_EJEMPLO, SOLICITUDES_DE_EJEMPLO } = require('../database/init');
const { BCRYPT_RONDAS } = require('../src/config/reglas');

const RAIZ = path.join(__dirname, '..');
const PUBLICO = path.join(RAIZ, 'public');
const DEMO = __dirname;
const FUENTE = path.join(DEMO, 'fuente');
const AVISO_GENERADO = 'Archivo generado por demo/armar-demo.js (npm run demo). No lo edites a mano: cambiá public/ y volvé a armarlo.';

// Los mismos datos de ejemplo que npm run db:init, con las contraseñas ya encriptadas.
// Acá la sal de bcrypt es fija para que demo/app.js no cambie cada vez que se arma la demo.
// Es solo para estos usuarios de ejemplo: el servidor y los registros nuevos usan una sal al azar.
const SAL_FIJA = `$2a$${String(BCRYPT_RONDAS).padStart(2, '0')}$OrganizadorViajesDemo0`;

function armarDatosDeEjemplo() {
  return {
    usuarios: USUARIOS_DE_EJEMPLO.map(({ nombre, email, contrasena, telefono, rol, agencia }) => ({
      nombre,
      email,
      contrasenaHash: bcrypt.hashSync(contrasena, SAL_FIJA),
      telefono,
      rol,
      agencia
    })),
    solicitudes: SOLICITUDES_DE_EJEMPLO.map((s) => ({
      email: s.email,
      destino: s.destino,
      fecha_salida: s.salida,
      fecha_regreso: s.regreso,
      pasajeros: s.pasajeros,
      presupuesto: s.presupuesto,
      preferencias: s.preferencias
    }))
  };
}

// Cambia los imports de "./api.js" (desde public/js) por api-local.js, y jsonwebtoken por token-local.js.
const cambiarPorVersionesDeLaDemo = {
  name: 'versiones-de-la-demo',
  setup(armado) {
    armado.onResolve({ filter: /^\.\/api\.js$/ }, (args) =>
      args.importer.startsWith(path.join(PUBLICO, 'js')) ? { path: path.join(FUENTE, 'api-local.js') } : undefined
    );
    armado.onResolve({ filter: /^jsonwebtoken$/ }, () => ({ path: path.join(FUENTE, 'token-local.js') }));
  }
};

async function armarJavaScript() {
  await esbuild.build({
    entryPoints: [path.join(PUBLICO, 'js', 'app.js')],
    outfile: path.join(DEMO, 'app.js'),
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: ['es2020'],
    charset: 'utf8',
    // bcryptjs prueba primero el crypto de Node y, si no está, usa el del navegador.
    external: ['crypto'],
    define: { DATOS_DE_EJEMPLO: JSON.stringify(armarDatosDeEjemplo()) },
    banner: { js: `// ${AVISO_GENERADO}` },
    plugins: [cambiarPorVersionesDeLaDemo],
    logLevel: 'warning'
  });
}

function armarCSS() {
  let css = fs.readFileSync(path.join(PUBLICO, 'styles.css'), 'utf8');
  css = css.replace(/url\("fonts\/([^"]+\.woff2)"\)/g, (_, archivo) => {
    const base64 = fs.readFileSync(path.join(PUBLICO, 'fonts', archivo)).toString('base64');
    return `url("data:font/woff2;base64,${base64}")`;
  });
  css += `
/* ---------- Aviso de la demo ---------- */
.aviso-demo {
  max-width: 1180px;
  margin: 14px auto 0;
  padding: 0 24px;
}
.aviso-demo > div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px 16px;
  flex-wrap: wrap;
  padding: 10px 16px;
  border-radius: 18px;
  background: rgba(8, 22, 44, 0.55);
  border: 1px dashed var(--luz-pista);
  font-size: 0.86rem;
  line-height: 1.45;
  color: var(--texto-suave);
}
.aviso-demo strong { color: var(--luz-pista); }
`;
  fs.writeFileSync(path.join(DEMO, 'styles.css'), `/* ${AVISO_GENERADO} */\n${css}`);
}

function copiarMedia() {
  const origen = path.join(PUBLICO, 'media');
  const destino = path.join(DEMO, 'media');
  fs.mkdirSync(destino, { recursive: true });
  for (const archivo of fs.readdirSync(origen)) {
    fs.copyFileSync(path.join(origen, archivo), path.join(destino, archivo));
  }
}

function armarHTML() {
  let html = fs.readFileSync(path.join(PUBLICO, 'index.html'), 'utf8');
  const cambios = [
    [/\s*<link rel="preload"[^>]*>/g, ''],
    ['<script type="module" src="js/app.js"></script>', '<script src="app.js"></script>'],
    ['<title>Organizador Inteligente de Viajes</title>', '<title>Organizador Inteligente de Viajes · Demo</title>'],
    [
      '</header>',
      `</header>
  <aside class="aviso-demo" aria-label="Aviso de la demo">
    <div>
      <span><strong>Versión de demostración.</strong> Funciona sin servidor: los datos se guardan en este navegador y la IA está simulada.</span>
      <button type="button" id="reiniciar-demo" class="boton boton-secundario boton-chico">Reiniciar datos</button>
    </div>
  </aside>`
    ]
  ];
  for (const [buscado, reemplazo] of cambios) {
    const antes = html;
    html = html.replace(buscado, reemplazo);
    if (html === antes) throw new Error(`No encontré en index.html: ${buscado}`);
  }
  html = html.replace(/<!doctype html>/i, (inicio) => `${inicio}\n<!-- ${AVISO_GENERADO} -->`);
  fs.writeFileSync(path.join(DEMO, 'index.html'), html);
}

armarJavaScript()
  .then(() => {
    armarCSS();
    copiarMedia();
    armarHTML();
    console.log('Demo armada: abrí demo/index.html con doble clic.');
  })
  .catch((error) => {
    console.error('No se pudo armar la demo:', error.message);
    process.exit(1);
  });
