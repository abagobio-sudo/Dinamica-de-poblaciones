import {readFileSync,writeFileSync} from 'node:fs'
const data=readFileSync('logs/f05c2-series.csv','utf8').trim().split(/\r?\n/).slice(1).map(r=>r.split(','))
const base=data.find(r=>r[0]==='R9'&&r[1]==='0')
const names=['Ratones ×2','Sin lechuzas','Conejos ×2','Sin zorros','35 °C','Lluvia al 200 %',...['Conejos','Ratones','Zorros','Lechuzas','Linces'].flatMap(n=>[n+' al 50 %',n+' al 150 %']),'15 °C','30 °C','Lluvia al 50 %','Lluvia al 150 %']
let report='# Resultados de los experimentos · F05c2\n\nCada cifra de biomasa indica el cambio porcentual respecto al bosque de referencia del mismo mes. Agua indica el porcentaje disponible, con una referencia del 80 %. Las cifras se redondean a dos decimales. Los cambios se aplican desde el inicio. La referencia permanece en equilibrio.\n\n'
for(const [i,n] of names.entries()){
 const k=i<6?'R'+(i+5):'Libre'+(i-5)
 report+='## '+k+' · '+n+'\n\n| Mes | Herbáceas | Bellotas | Conejos | Ratones | Zorros | Lechuzas | Linces | Agua |\n|---|---|---|---|---|---|---|---|---|\n'
 const stops=i===2?[12,24,60]:i<4?[12,30,60]:[6,30,60]
 for(const r of data.filter(r=>r[0]===k&&stops.includes(+r[1]))){
 const a=r.slice(2,9).map((v,j)=>100*(v/base[j+2]-1))
 report+='| '+r[1]+' | '+[...a,100*r[11]].map(v=>v.toFixed(2).replace('.',',')+' %').join(' | ')+' |\n'
 }
 report+='\n'
}
writeFileSync('logs/Resultados-F05c2.md',report)
