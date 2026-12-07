import {cards,base,graph,label} from '../src/components/chainData.ts'
import {writeFileSync} from 'node:fs'
let s='# Guía de campo · Cadenas tróficas\n\nEl simulador conserva sus ocho grupos y los detritos. En el juego, E representa a la encina a través de su alimento disponible. En el motor solo se sigue la biomasa de bellotas. No se cuentan árboles. La zarzamora se representa por sus moras. Los frutos no añaden eslabones. El agua es un distractor abiótico. Los niveles de consumidor dependen del recorrido concreto.\n\n![Lámina de campo](../src/assets/guia.png)\n\nLas posiciones de la lámina se leen por filas de izquierda a derecha. Las tres fichas restantes usan dibujos vectoriales. Véase [Fuentes y alcance](F05d2-fuentes.md).\n'
for(const [k,[name,latin,diet,info,i]] of Object.entries(cards)){
 const prey=graph.filter(e=>e[1]===k).map(e=>label(e[0]))
 const consumers=graph.filter(e=>e[0]===k).map(e=>label(e[1]))
 s+='\n## '+k+' · '+name+'\n\n'+latin+' · '+(base.includes(k)?'Base EcoLab':'Solo juego')+' · '+(i<16?'Imagen '+(i+1):'SVG')+'\n\n'+diet+'. '+info+'\n\n'
 if(prey.length)s+='Recibe alimento de '+prey.join(', ')+'.\n\n'
 if(consumers.length)s+='Sirve de alimento a '+consumers.join(', ')+'.\n'
}
writeFileSync('docs/F05d2-catalogo.md',s)
