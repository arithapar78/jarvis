const fs=require('node:fs'), {spawnSync}=require('node:child_process'),{parseEnv}=require('node:util')
process.chdir(__dirname)
if(!parseEnv)throw Error('Install Node.js 22 or newer from nodejs.org')
const env=fs.existsSync('.env')?parseEnv(fs.readFileSync('.env','utf8')):{}
function vc(args,value){
 const result=spawnSync('npx',['--yes','vercel@latest',...args],{input:value,stdio:[value===undefined?'inherit':'pipe','inherit','inherit']})
 if(result.status!==0)process.exit(1)
}
async function main(){
 const rl=require('node:readline/promises').createInterface({input:process.stdin,output:process.stdout})
 console.log('Use a dedicated JARVIS project. This updates production variables and publishes the dashboard.')
 if(!env.JARVIS_PASSWORD){
 env.JARVIS_PASSWORD=require('node:crypto').randomBytes(18).toString('hex')
 console.log('Save your new JARVIS password privately:',env.JARVIS_PASSWORD)
 }
 if(!env.GROQ_API_KEY)console.log('No Groq key found. Add GROQ_API_KEY to .env before deployment for chat.')
 const reply=await rl.question('Continue to Vercel? [y/N] ')
 rl.close()
 if(!/^y(es)?$/i.test(reply.trim()))return
 vc(['login'])
 vc(['link'])
 const project=JSON.parse(fs.readFileSync('.vercel/project.json','utf8'))
 const confirm=require('node:readline/promises').createInterface({input:process.stdin,output:process.stdout})
 const ok=await confirm.question('Update production settings and deploy to '+(project.projectName||project.projectId)+'? [y/N] ')
 confirm.close()
 if(!/^y(es)?$/i.test(ok.trim()))return
 for(const name of ['JARVIS_PASSWORD','GROQ_API_KEY','GROQ_MODEL','FISH_AUDIO_API_KEY','FISH_VOICE_ID','GOOGLE_CLIENT_ID','GOOGLE_CLIENT_ID_2']){
 if(env[name])vc(['env','add',name,'production','--force','--yes'],env[name])
 }
 vc(['deploy','--prod','--yes'])
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
