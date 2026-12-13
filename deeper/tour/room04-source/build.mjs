import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'

const {outputFiles} = await build({
  entryPoints:['main.js'], bundle:true, minify:true, write:false,
  loader:{'.png':'dataurl'}, target:'es2020',legalComments:'inline'
})
const template = await readFile('template.html','utf8')
const css = await readFile('room.css','utf8')
const license = await readFile('node_modules/three/LICENSE','utf8')
const page = template.replace('/*STYLE*/',()=>css)
  .replace('/*SCRIPT*/',()=>outputFiles[0].text.replaceAll('</script','<\\/script'))
  .replace('<!--LICENSE-->',()=>'<!-- Three.js\n'+license+'-->')
await writeFile('index.html',page)
