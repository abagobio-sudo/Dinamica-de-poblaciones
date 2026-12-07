import type { MonthlySample } from '../index.ts'

export function WaterChart({series,month}:{series:readonly MonthlySample[];month:number}){
  const x=(i:number)=>50+600*i/(series.length-1)
  const water=series.map(s=>100*s.climate!.water)
  const y=(v:number)=>150-v*1.3
  const percent=(v:number)=>v.toLocaleString('es-ES',{maximumFractionDigits:2})+' %'
  return <section className="card water-chart">
    <h3>Agua disponible · mes {month} · {percent(water[month])}</h3>
    <svg viewBox="0 0 690 184" role="img" aria-label="Agua disponible por mes. La línea discontinua indica la referencia del 80 %.">
      {[0,40,80,100].map(v=><g key={v}><text x="0" y={y(v)+4}>{v} %</text>
        <line x1="50" x2="650" y1={y(v)} y2={y(v)} stroke={v===80?'#254335':'#d1d9ce'} strokeDasharray={v===80?'5 4':''}/></g>)}
      {[0,1,2,3,4,5].map(i=>i*(series.length-1)/5).map(t=><text key={t} x={x(t)} y="174" textAnchor="middle">{t}</text>)}
      <polyline points={water.map((v,i)=>x(i)+','+y(v)).join(' ')} stroke="#087894" strokeWidth="3" fill="none"/>
      <line x1={x(month)} x2={x(month)} y1="20" y2="150" stroke="#815637"/>
      <circle cx={x(month)} cy={y(water[month])} r="5" fill="#134e63"/>
    </svg>
    <details><summary>Agua por mes · referencia del 80 %</summary>
    <table><thead><tr><th>Mes</th><th>Agua disponible</th></tr></thead><tbody>
      {water.map((v,i)=><tr key={i} aria-current={i===month}><th>{i}</th><td>{percent(v)}</td></tr>)}
    </tbody></table></details>
  </section>
}
