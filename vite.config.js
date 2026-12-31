import {mountContact} from './contact.mjs'
import { defineConfig } from 'vite'
import { resolve } from 'node:path'
export default defineConfig({
 plugins:[{name:'lumina-contact',configureServer:mountContact,configurePreviewServer:mountContact}],
 server:{fs:{deny:['.env','.env.*','*.{crt,pem}','**/.git/**','**/contact.mjs','**/server.mjs','**/tools/**','**/tests/**']},host:'127.0.0.1',port:5148,strictPort:true,watch:{ignored:['**/evidence/**','**/public/previews/**']}},
 build:{target:'esnext',rollupOptions:{input:{home:resolve('index.html'),studio:resolve('studio.html')}}}
})
