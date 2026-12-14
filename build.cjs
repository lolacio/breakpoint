const fs=require('fs'),path=require('path');
const root=process.env.BP_MODULES || path.resolve('node_modules');
const esbuild=require(root+'/esbuild');
let img={};
for(let file of fs.readdirSync('art'))img[file.split('.')[0]]='data:image/jpeg;base64,'+fs.readFileSync('art/'+file).toString('base64');
let code=esbuild.buildSync({entryPoints:['src/game.js'],nodePaths:[root],bundle:true,write:false,target:'es2020',minify:true,legalComments:'inline'}).outputFiles[0].text;
const html=fs.readFileSync('shell.html','utf8').replace('<!--game-->',()=>'<script>const ART='+JSON.stringify(img)+';\n'+code.replaceAll('</script','<\\/script')+'\n</script>\n<!-- Three.js\n'+fs.readFileSync(root+'/three/LICENSE','utf8')+'\n-->');
fs.writeFileSync(process.env.BP_OUTPUT || 'index.html',html);console.log(html.length);
