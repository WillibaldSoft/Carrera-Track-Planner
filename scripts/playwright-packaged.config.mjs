import { defineConfig } from '@playwright/test'
import path from 'node:path'
import os from 'node:os'
import {randomUUID} from 'node:crypto'
const app=process.env.PLANNER_PACKAGED_APP
if(!app)throw new Error('PLANNER_PACKAGED_APP is required')
const node=process.env.PLANNER_SMOKE_NODE||path.join(app,process.platform==='win32'?'node.exe':'node')
const port=process.env.PLANNER_SMOKE_PORT||'3185'
export default defineConfig({
 testDir:path.resolve(import.meta.dirname,'../tests/packaged-standalone'),workers:1,reporter:'list',
 outputDir:path.join(os.tmpdir(),'planner-packaged-results-'+randomUUID()),
 use:{baseURL:`http://127.0.0.1:${port}`,locale:'de-DE',viewport:{width:1440,height:1000},screenshot:'only-on-failure'},
 webServer:{command:`"${node}" "${path.join(app,'standalone-server.mjs')}"`,cwd:app,
 url:`http://127.0.0.1:${port}`,reuseExistingServer:false,
 env:{PORT:port,RACEHUBOS_PLANNER_DATA_DIR:process.env.PLANNER_SMOKE_DATA_DIR||path.join(os.tmpdir(),'planner-packaged-data-'+randomUUID())}}
})
