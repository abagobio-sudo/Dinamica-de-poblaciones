import {strToU8,zipSync} from 'fflate'
import {tables,type Tables} from './assessment'
import {student,session} from './storage'
const xml=(v:unknown)=>String(v??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const relationships=(items:string[][])=>'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+items.map(([t,path],i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/'+t+'" Target="'+path+'"/>').join('')+'</Relationships>'
function workbook(data:Tables){
 const files:Record<string,Uint8Array>={}
 const add=(name:string,body:string)=>files[name]=strToU8('<?xml version="1.0" encoding="UTF-8"?>'+body)
 const names=Object.keys(data)
 const parts=[['workbook','sheet.main'],['styles','styles'],...names.map((_,i)=>['worksheets/sheet'+(i+1),'worksheet'])]
 add('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+parts.map(([path,t])=>'<Override PartName="/xl/'+path+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.'+t+'+xml"/>').join('')+'</Types>')
 add('_rels/.rels',relationships([['officeDocument','xl/workbook.xml']]))
 add('xl/_rels/workbook.xml.rels',relationships([...names.map((_,i)=>['worksheet','worksheets/sheet'+(i+1)+'.xml']),['styles','styles.xml']]))
 add('xl/workbook.xml','<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets>'+names.map((n,i)=>'<sheet name="'+n+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>')
 add('xl/styles.xml','<styleSheet xmlns="'+ns+'"><fonts count="2"><font><sz val="10"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="10"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF185447"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>')
 names.forEach((name,i)=>{
 const rows=data[name],widths=rows[0].map((_,j)=>rows.reduce((w,r)=>Math.max(w,Math.min(64,String(r[j]??'').length+5)),16))
 const cols=widths.map((w,j)=>'<col min="'+(j+1)+'" max="'+(j+1)+'" width="'+w+'" customWidth="1"/>').join('')
 const body=rows.map((r,n)=>{
 const h=Math.min(220,Math.max(28,...r.map((v,j)=>16*Math.ceil(String(v??'').length/(widths[j]-4)))))
 return '<row r="'+(n+1)+'" ht="'+h+'" customHeight="1">'+r.map((v,j)=>'<c r="'+String.fromCharCode(65+j)+(n+1)+'" s="'+(n?0:1)+'" '+(typeof v==='number'?'t="n"><v>'+v+'</v>':v==null||v===''?'>':'t="inlineStr"><is><t xml:space="preserve">'+xml(v)+'</t></is>')+'</c>').join('')+'</row>'
 }).join('')
 add('xl/worksheets/sheet'+(i+1)+'.xml','<worksheet xmlns="'+ns+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols>'+cols+'</cols><sheetData>'+body+'</sheetData><autoFilter ref="A1:'+String.fromCharCode(64+widths.length)+rows.length+'"/></worksheet>')
 })
 return zipSync(files)
}
export function download(excel:boolean){
 const data=tables(),base='EcoLab_'+(session||'libre')+'_'+(student||'anonimo')
 const bytes=excel?workbook(data):zipSync(Object.fromEntries(Object.entries(data).map(([name,rows])=>[name+'.csv',strToU8('\uFEFF'+rows.map(row=>row.map(v=>{
 const s=String(v??'')
 return '"'+(typeof v==='string'&&/^[\s\u0000-\u001f]*[=+@\-＝＋－＠]/.test(s)?"'":'')+s.replaceAll('"','""')+'"'
 }).join(';')).join('\r\n'))])))
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([new Uint8Array(bytes)],{type:excel?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'application/zip'}))
 link.download=base+(excel?'.xlsx':'_CSV.zip');link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}