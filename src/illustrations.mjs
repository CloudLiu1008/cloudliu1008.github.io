import {writeFileSync} from 'node:fs'
const line=(d,c='#86a8a7',fill='none')=>`<path d="${d}" stroke="${c}" fill="${fill}"/>`
const lime='#c3f476',teal='#81c7be'
const at=(x,y,body,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`
const text=(x,y,body,c=lime,size=14)=>`<text x="${x}" y="${y}" fill="${c}" font-family="Consolas,monospace" font-size="${size}" letter-spacing="1.5">${body}</text>`
const dot=(x,y,c=lime,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const ring=(x,y,r,c=teal)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" fill="#0f1a1d"/>`
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function plate(c=teal) {
 return line('M-90 0v10l90 45 90-45V0',c,'#142929')+line('M-90 0 0-45 90 0 0 45Z',c,'#142124')+line('M-70 0 0-35 70 0 0 35Z','#335354')
}
function box(color=teal){
 return line('M-50 0 0-25 50 0 0 25Z',color,'#293c36')+line('M-50 0v54L0 79V25Z',color,'#172726')+line('M50 0v54L0 79V25Z',color,'#1e3131')+
 line('M-31 -10 19 15v16l11-6V10L-20-15Z',color,'#32473c')+
 at(-41,19,times(10,i=>line(`M${i*2.6} ${i*1.3}v${i%3===0?16:12}`,color)))+line('M-41 43l19 9M32 51l11-6m-4 2V34m-4 6 4-6 4 2',color)
}
function paint(id,body){
 writeFileSync('assets/'+id+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" fill="none" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round">
 <defs><pattern id="grid" width="54" height="27" patternUnits="userSpaceOnUse"><path d="M0 0L54 27M0 27L54 0" stroke="#6e9896" opacity=".15" stroke-width=".75"/></pattern>
 <radialGradient id="fade"><stop offset=".55" stop-color="white"/><stop offset="1" stop-color="black"/></radialGradient><mask id="m"><rect width="640" height="360" fill="url(#fade)"/></mask></defs>
 <rect width="640" height="360" fill="url(#grid)" mask="url(#m)"/>
 ${body}</svg>`)
}
paint('scm',
 line('M47 213 330 69 588 198 310 337Z M98 240 373 100M245 303 524 163','#2e4d4e')+
 line('M115 196 310 99 514 201 315 302 115 196',lime)+dot(206,151)+dot(405,146)+dot(219,251)+dot(423,248)+
 at(308,146,plate(lime),1.25)+at(308,53,box(lime),1.31)+
 at(119,206,plate())+at(120,158,box(),.73)+
 at(511,209,plate())+at(489,182,box(),.48)+at(533,162,box(),.48)+at(533,132,box(lime),.48)+
 line('M119 141V84h48M397 67h68l36 36M309 303v-50',teal)+
 text(90,70,'01 / SKU',teal)+text(407,53,'02 / BOM')+text(448,290,'03 / QC',teal)+
 at(309,249,plate(lime),.77)+at(309,238,plate(lime),.77)+at(309,227,plate(lime),.77)+
 line('M280 225l26 13 34-17M288 221l18 9 25-13M297 217l9 5 17-9',lime))
paint('operations',
 line('M74 247l196 67 295-119M122 270V84l411-35v176M151 82v160l338-27','#355658')+
 times(6,i=>line(`M151 ${96+i*26}l338-26`,'#263f41'))+
 times(11,i=>{const h=[33,43,41,62,58,49,90,85,112,103,122][i]
 return at(173+i*28,244-i*2.1,line(`M0 0v-${h}l15-1v${h}z`,i===8?lime:teal,i===8?'#779e46':'#213838'))})+
 line('M150 202 207 165 264 177 309 121 343 139 402 77 453 96 512 46',lime)+
 dot(207,165)+dot(309,121)+dot(402,77)+dot(512,46)+text(104,57,'LIVE / RPA')+
 at(452,218,plate())+at(452,193,plate())+at(452,168,plate(lime))+
 line('M428 165v-9l28 13-28 13z',lime,lime)+text(220,285,'REPORT',teal))
paint('talentbay',
 times(3,i=>at(90+i*142,86-i*14,
 line('M0 0h150v205H0Z',i===2?lime:teal,'#142427')+ring(42,49,20)+
 line('M80 41h42M80 55h25M22 96h105M22 114h82M22 132h94M22 150h50',teal)+text(20,183,'CV / 0'+(i+1))))+
 ring(470,180,59,lime)+line('M513 223l51 51M442 182l19 19 39-43',lime)+text(90,55,'TALENT / JD'))
paint('goldsail',
 line('M62 241l142-75 134 112 176-165M142 280 330 66 520 254','#345451')+
 times(4,i=>{const [x,y]=[[126,170],[295,70],[504,152],[342,282]][i];return line(`M320 176L${x} ${y}`,teal)+at(x,y,plate(),.64)+dot(x,y,lime,6)})+
 at(320,184,plate(lime))+line('M272 186l46-92v92zM328 124l37 62h-37Z',lime,'#3e5836')+text(95,120,'FOB')+text(472,108,'USD')+text(423,285,'AGENT',teal))
paint('membership',
 at(190,100,line('M0 0h244v158H0Z',teal,'#132225')+line('M0 39h244M25 65h87M25 88h112M25 110h46',teal)+text(22,27,'MEMBER'))+
 times(4,i=>at(383,250-i*16,`<ellipse rx="82" ry="36" fill="#223b34" stroke="${lime}"/>`))+
 line('M383 177l10 12 26 3-19 9 4 13-21-6-21 6 5-13-20-9 26-3Z',lime,lime)+text(183,76,'POINTS +',lime))
paint('kiwi-desk',
 times(3,i=>at(319,238-i*45,plate(i===2?lime:teal),1.38))+
 line('M266 148l52 27 60-30M282 142l36 18 44-22M296 134l22 12 28-15',lime)+
 line('M182 145h-44V88M456 148h64v84M176 221H92M459 103l37-37',teal)+dot(138,88)+dot(520,232)+dot(92,221)+dot(496,66)+text(110,64,'RAG')+text(450,266,'INDEX',teal))

// The sliding gauge links the same clause in two editions, with no document data.
const gold='#ffca73'
function termSheet(title,changed){
 const accent=changed?gold:lime
 const sheet='M0 0H163L196 33V244H0Z'
 return at(5,6,line(sheet,'#355451','#112022'))+
  line(sheet,teal,'#132528')+line('M163 0V33H196Z',teal,'#23413f')+
  text(20,36,title,accent,19)+line('M20 51H175M20 198H175','#385554')+
  line('M20 71h12m10 0h87m10 0h36M42 86h97M20 158h12m10 0h64m10 0h59M42 173h108','#679993')+
  line('M15 104H181V140H15Z',accent,changed?'#403526':'#293f2c')+
  dot(31,122,accent,3)+line('M43 122h46',accent)+
  line(changed?'M101 118h27v8h-27Z':'M101 118h59v8h-59Z',accent,accent)+
  line('M20 217h46m9 0h13M147 214h28M147 221h19','#527d78')
}
paint('goldruler',
 line('M49 66V38h28M563 38h28v28M49 294v28h28M563 322h28v-28','#406462')+
 at(70,56,termSheet('BID',false))+at(374,56,termSheet('CONTRACT',true))+
 line('M303 31h34v298h-34Z',gold,'#322e23')+
 times(41,i=>line(`M303 ${58+i*6}h${i%5===0?21:9}`,i%5===0?gold:'#af9160'))+
 ring(320,44,4,gold)+line('M315 315h10',gold)+
 line('M251 178h43',lime)+dot(251,178)+line('M346 178h43',gold)+dot(389,178,gold)+
 line('M286 178l14-18h40l14 18-14 18h-40Z',gold,'#192524')+
 '<g stroke-width="2.8">'+line('M310 174h20M310 182h20M326 168l-12 20',gold)+'</g>')
