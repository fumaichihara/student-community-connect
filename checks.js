import './build.js'
import {readFileSync,existsSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {SITE} from './src/data/site.js'
const html=name=>readFileSync('dist/'+name+'.html','utf8')
for(const file of readdirSync('dist').filter(f=>f.endsWith('.html'))){
 const page=html(file.slice(0,-5))
 assert.equal(page.match(/<h1>/g)?.length,1)
 for(const [,target] of page.matchAll(/href="\/([^"]*)"/g)){
  assert.ok(existsSync('dist/'+(target||'index')+'.html')||target==='index.css',target)
 }
 assert.doesNotMatch(page,/29名|送信完了|募集中/)
}
assert.ok(html('join').includes(SITE.googleFormUrlDirect))
for(const key of ['business','contact','projects','interviews']){
 assert.ok(html(key).includes('mailto:'+SITE.contactEmail))
}
