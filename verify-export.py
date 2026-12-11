from pathlib import Path
import openpyxl, csv, io, zipfile, hashlib
root=Path('ejemplos')
w=openpyxl.load_workbook(root/'EcoLab_DEMO_FICTICIO.xlsx')
assert w.sheetnames==['Resumen','Pretest','Postest','Retos','Juegos']
assert list(w['Resumen'].values)[1]==('FICTICIO','DEMO',7,'Entregada',10,'Entregada',3,1,1,1)
assert w['Retos']['F2'].value=='=1+2' and w['Retos']['I2'].value.startswith('@')
assert w['Juegos']['K2'].value and w['Juegos']['I2'].value
assert w['Retos']['J2'].value=='Necesito revisar este concepto.'
for name,score in [('Pretest',7),('Postest',10)]:
 rows=list(w[name].values)[1:]
 assert len(rows)==10 and sum(r[9] for r in rows)==score
 for i,r in enumerate(rows):
  assert r[4]=='P%02d'%(i+1) and r[9]==int(r[6]=='BDACDBACDB'[i])
  assert r[5] and r[10] and r[11] and r[13]
with zipfile.ZipFile(root/'EcoLab_DEMO_FICTICIO_CSV.zip') as archive:
 for sheet in w:
  raw=archive.read(sheet.title+'.csv')
  assert raw.startswith(b'\xef\xbb\xbf')
  rows=list(csv.reader(io.StringIO(raw.decode('utf-8-sig')),delimiter=';'))
  assert len(rows)==sheet.max_row
  for n,row in enumerate(sheet):
   if n:assert rows[n][:2]==['FICTICIO','DEMO']
   for j,cell in enumerate(row):
    assert cell.data_type!='f'
    v='' if cell.value is None else str(cell.value)
    assert 'HISTORICO_ANONIMO' not in v and 'OTRO' not in v and 'OTRA' not in v
    if v.startswith(('=','@')):v="'"+v
    assert rows[n][j]==v,(n,j)
  print(sheet.title,len(rows)-1,'filas verificadas')
  (root/(sheet.title+'.csv')).write_bytes(raw)
print('openpyxl',openpyxl.__version__,'OK. XLSX, CSV, perfiles, notas y texto seguro')
