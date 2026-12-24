const fs=require('fs'),{buildSync}=require('esbuild')
const {execFileSync}=require('child_process')
fs.mkdirSync('release',{recursive:true})
if(process.argv.includes('--models'))for(const name of ['lamp','post','train']){
 execFileSync(process.execPath,['node_modules/sculta-3d/bin/sculta.mjs','eval','--strict','--scene','--out','models/'+name+'.glb','models/'+name+'.sculta'])
}
let js=buildSync({entryPoints:['src/main.js'],bundle:true,write:false,minify:true,target:'es2020',legalComments:'none',loader:{'.glb':'binary'}}).outputFiles[0].text
const license=fs.readFileSync('node_modules/three/LICENSE','utf8')
const mp4=fs.readFileSync('src/media/39474891456-1-192.mp4').toString('base64')
const html=fs.readFileSync('src/page.html','utf8').replace('/*CODE*/',()=>js.replaceAll('</script','<\\/script')).replace('<!--LICENSE-->','<!-- Three.js \n'+license+' -->')
 .replace('<!--MP4-->',()=>mp4)
fs.writeFileSync('release/雪落平安夜.html',html)
console.log('Built '+(Buffer.byteLength(html)/1024).toFixed(1)+' KiB')
