const fs=require('fs'),{buildSync}=require('esbuild')
const {execFileSync}=require('child_process')
const web=process.argv.includes('--web')
const outputDir=web?'release/web':'release'
const videoPath='src/media/39474891456-1-192.mp4'
fs.mkdirSync(outputDir,{recursive:true})
if(process.argv.includes('--models'))for(const name of ['lamp','post','train']){
 execFileSync(process.execPath,['node_modules/sculta-3d/bin/sculta.mjs','eval','--strict','--scene','--out','models/'+name+'.glb','models/'+name+'.sculta'])
}
let js=buildSync({entryPoints:['src/main.js'],bundle:true,write:false,minify:true,target:'es2020',legalComments:'none',loader:{'.glb':'binary'}}).outputFiles[0].text
const license=fs.readFileSync('node_modules/three/LICENSE','utf8')
const movieData=web
 ? '<script id="movieData" type="application/octet-stream" data-src="./easter-egg.mp4"></script>'
 : '<script id="movieData" type="application/octet-stream">'+fs.readFileSync(videoPath).toString('base64')+'</script>'
const html=fs.readFileSync('src/page.html','utf8').replace('/*CODE*/',()=>js.replaceAll('</script','<\\/script')).replace('<!--LICENSE-->','<!-- Three.js \n'+license+' -->')
 .replace('<!--MOVIE_DATA-->',()=>movieData)
fs.writeFileSync(outputDir+'/'+(web?'index.html':'雪落平安夜.html'),html)
if(web)fs.copyFileSync(videoPath,outputDir+'/easter-egg.mp4')
console.log('Built '+(Buffer.byteLength(html)/1024).toFixed(1)+' KiB')
