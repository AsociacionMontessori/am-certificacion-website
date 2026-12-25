import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join, resolve } from 'node:path'

export function verifyPortal(directory) {
  const html = readFileSync(join(directory, 'index.html'), 'utf8')
  if (!html.includes('name="ammac-release" content="portal"')) {
    throw new Error('El portal no se compiló con la configuración requerida para producción. No publicar.')
  }
  if (!/<meta name="robots" content="noindex, nofollow, noarchive"/.test(html)) {
    throw new Error('El portal de alumnos debe permanecer fuera de los buscadores.')
  }
  const assets = [...html.matchAll(/(?:src|href)="\/(assets\/[a-zA-Z0-9_.-]+)"/g)].map(item => item[1])
  if (!assets.some(name => name.endsWith('.js')) || !assets.some(name => name.endsWith('.css'))) {
    throw new Error('No se encontró la entrada de la aplicación o su hoja de estilos.')
  }
  for (const name of ['offline.html', 'sw.js', 'manifest.webmanifest', 'images/lasc.png', ...assets]) {
    if (!existsSync(join(directory, name))) throw new Error(`Falta un archivo de publicación: ${name}`)
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  verifyPortal(fileURLToPath(new URL('../dist/', import.meta.url)))
  console.log('Portal verificado para Hosting.')
}
