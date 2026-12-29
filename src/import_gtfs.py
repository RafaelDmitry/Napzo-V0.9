"""Build two independent, local transit catalogues from extracted GTFS feeds."""
from collections import defaultdict,Counter
from pathlib import Path
import csv,json,sys,math
base=Path(sys.argv[1])
out=Path('web/transit')
names=['MRT Jakarta','LRT Jakarta','LRT Jabodebek','LRT Palembang','Transjakarta']
def sec(t):
 a,b,c=map(int,t.split(':'));return 3600*a+60*b+c
def export(modes,filename):
 lines=[];issues=Counter()
 for n in modes:
  d=base/['train','lrt-jakarta','lrt-jabodebek','lrt-palembang','bus'][n]
  def read(f):
   if not (d/(f+'.txt')).exists():return []
   with open(d/(f+'.txt'),encoding='utf-8-sig') as h:return list(csv.DictReader(h))
  cal={a['service_id']:[''.join(list(a.values())[1:8]),a['start_date'],a['end_date']] for a in read('calendar')}
  stops={a['stop_id']:[a['stop_name'],round(float(a['stop_lat']),6),round(float(a['stop_lon']),6)] for a in read('stops')}
  pts=defaultdict(list);times=defaultdict(list);freq=defaultdict(list)
  for a in read('shapes'):pts[a['shape_id']].append((int(a['shape_pt_sequence']),round(float(a['shape_pt_lat']),6),round(float(a['shape_pt_lon']),6)))
  for a in read('stop_times'):times[a['trip_id']].append((int(a['stop_sequence']),a['stop_id'],sec(a['arrival_time']),sec(a['departure_time']),a.get('pickup_type')=='1',a.get('drop_off_type')=='1'))
  for a in read('frequencies'):freq[a['trip_id']].append([sec(a['start_time']),sec(a['end_time']),int(a['headway_secs'])])
  grouped={}
  for t in read('trips'):
   tid=t['trip_id'];tt=sorted(times[tid]);sid=t['shape_id'];r=t['route_id']
   c=cal[t['service_id']]
   if c[2]<'20261229' or not tt or not pts[sid]:issues['expired or empty']+=1;continue
   if n==4 and not freq[tid]:issues['missing frequency']+=1;continue
   if any(b[2]<=a[3] for a,b in zip(tt,tt[1:])):issues['bad times']+=1;continue
   key=(r,sid,tuple((a[1],a[4],a[5]) for a in tt))
   if key not in grouped:
    path=[(y,x) for _,y,x in sorted(pts[sid])]
    seq=[];start=0
    # Snap stops in order. Prefer the first local minimum in a small tolerance on loops.
    for _,code,_,_,noin,noout in tt:
     name,lat,lon=stops[code]
     best=1e12;index=None
     for j in range(start,len(path)-1):
      y,x=path[j];yy,xx=path[j+1]
      u=yy-y;v=xx-x
      f=min(1,max(0,((lat-y)*u+(lon-x)*v)/(u*u+v*v or 1)))
      p,q=y+u*f,x+v*f;distance=math.hypot(lat-p,lon-q)*111000
      if distance<best:best=distance;index=j;point=(round(p,6),round(q,6))
      if best<35 and distance>130:break
     if best>120:break
     if point==path[index]:k=index
     elif point==path[index+1]:k=index+1
     else:k=index+1;path.insert(k,point)
     if seq and k<=seq[-1][1]:break
     seq.append([name,k,int(noin)+2*int(noout)]);start=k
    if len(seq)!=len(tt):issues['bad shape']+=1;continue
    line={'agency':names[n],'code':r if n==4 else ('Bekasi' if r=='LRT_BLUE' else 'Cibubur' if r=='LRT_GREEN' else 'M1' if n==0 else 'LRT'),'stops':seq,'shape':path,'runs':[]}
    lines.append(line);grouped[key]=line
   grouped[key]['runs'].append([c,[x[3] for x in tt],[x[2] for x in tt],freq[tid]])
  if n!=4:
   for f in ('LICENSE','attributions','README'):(out/(d.name+'-'+f+'.txt')).write_bytes((d/(f+'.txt')).read_bytes())
 (out/filename).write_text(json.dumps(lines,separators=(',',':'),ensure_ascii=False))
 print(filename,len(lines),len(set(l['code'] for l in lines)),issues,sum(len(l['runs']) for l in lines))
 print([(l['agency'],l['code'],l['stops'][0][0],l['stops'][-1][0],len(l['stops'])) for l in lines if l['code'] in ['1','M1','Bekasi','Cibubur','LRT']][:10])
export(range(4),'rail.json')
export([4],'bus.json')
