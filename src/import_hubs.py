"""python3 src/import_hubs.py INPUT_DIR  (see web/vendor/hubs.txt for data sources)"""
import json,csv,sys,math,re
from pathlib import Path
from zoneinfo import ZoneInfo
base=Path(sys.argv[1])
db=json.load(open(base/'air'))
bycode={r['iata']:r for r in db.values() if r['iata']}
def near(r,y,x):
 return r and abs(y-r['lat'])<1 and abs(x-r['lon'])<1
def valid(z,y,x):
 try:ZoneInfo(z)
 except (TypeError,KeyError,ValueError,OSError):return False
 return abs(y)<85 and abs(x)<=180 and (y or x)
out=[[],[]]
for r in csv.DictReader(open(base/'airports.csv',encoding='utf-8-sig')):
 code=r['iata_code']
 if not re.fullmatch('[A-Z]{3}',code) or code=='XXX' or r['type'] not in ['large_airport','medium_airport','small_airport','seaplane_base'] or 'construction' in r['name'].lower():continue
 y,x=round(float(r['latitude_deg']),5),round(float(r['longitude_deg']),5)
 src=next((t for t in [db.get(r['icao_code']),bycode.get(code)] if near(t,y,x)),None)
 if not src or not valid(src['tz'],y,x):continue
 out[0].append([code,r['name'],r['municipality'] or src['city'],r['iso_country'],y,x,src['tz'],r['icao_code'],int(r['scheduled_service']=='yes')+int(r['type']=='large_airport')])
for key,r in json.load(open(base/'ports')).items():
 if len(r.get('coordinates') or [])!=2:continue
 x,y=[round(float(v),5) for v in r['coordinates']]
 tz=r.get('timezone')
 if not valid(tz,y,x):continue
 alias={'IDSRG':'Tanjung Emas','IDSUB':'Tanjung Perak','IDTPP':'Jakarta'}.get(key,'')
 out[1].append([key,r['name'],alias or r.get('city') or '',key[:2],y,x,tz,r['country'],0])
for n,rows in enumerate(out):
 rows.sort(key=lambda a:(-a[8],a[0]))
 assert len(set(v[0] for v in rows))==len(rows)
 print(len(rows),len(set(v[3] for v in rows)))
 Path('web/transit/'+['airports','ports'][n]+'.json').write_text(json.dumps([r[:8] for r in rows],ensure_ascii=False,separators=(',',':')))
