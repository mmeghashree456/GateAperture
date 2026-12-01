import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { build } from 'esbuild'

const types = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
}
const files = ['index.html', 'login.html', ...(await readdir('dist/client/assets')).map(name => 'assets/' + name)]
const assets = Object.fromEntries(await Promise.all(files.map(async name =>
  ['/' + name, [types[name.split('.').at(-1)], await readFile('dist/client/' + name, 'utf8')]],
)))
await build({
  entryPoints: ['worker/index.js'],
  outfile: 'dist/server/index.js',
  bundle: true,
  format: 'esm',
  platform: 'browser',
  plugins: [{
    name: 'gateaperture-assets',
    setup(builder) {
      builder.onResolve({ filter: /^\.\/assets\.js$/ }, () => ({ path: 'frontend-assets', namespace: 'local-build' }))
      builder.onLoad({ filter: /.*/, namespace: 'local-build' }, () => ({
        contents: 'export const assets = ' + JSON.stringify(assets),
        loader: 'js',
      }))
    },
  }],
})
await mkdir('dist/.openai', { recursive: true })
await copyFile('.openai/hosting.json', 'dist/.openai/hosting.json')
