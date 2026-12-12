"""Run python3 scripts/refresh.py before building to refresh the static snapshot."""
import json, requests, re, datetime, concurrent.futures, pathlib
def fetch(url):
    r=requests.get(url,timeout=45)
    r.raise_for_status()
    return r.json()
raw=fetch('https://www.capitolstockwatch.com/data/trades.json')
people=fetch('https://unitedstates.github.io/congress-legislators/legislators-current.json')
from zoneinfo import ZoneInfo
today=datetime.datetime.now(ZoneInfo("America/New_York")).date().isoformat()
rows=[]
identities={}
photos={}
for x in raw:
    side=x['transaction_type'].split()[0]
    if side not in ['Purchase','Sale'] or x['asset_type'] not in ['ST','Stock','CS'] or not x['ticker'] or x['security_type']!='stock': continue
    d=x['filing_date']
    if not (d and x['transaction_date'] and x['transaction_date']<=d<=today and x['amount_range_high'] and x['amount_range_low']):continue
    name=x['filer_name'].replace('John J McGuire III','John McGuire').replace('Thomas H. Kean Jr','Thomas H. Kean').strip(',')
    chamber=x['chamber']
    def clean(s):return re.sub('[^a-z]','',s.lower())
    matches=[p for p in people if p['terms'][-1]['state']==x['state'] and p['terms'][-1]['type']==('rep' if chamber=='house' else 'sen') and clean(name).endswith(clean(p['name']['last']))]
    face=''
    if len(matches)==1:
        p=matches[0]
        face=p['id']['bioguide']
        name=p['name'].get('official_full',name)
        photos[face]=name
    identities[x['filer_id']]=dict(name=name,face=face,party={'Republican':'R','Democrat':'D'}.get(matches[0]['terms'][-1]['party'],x['party']) if len(matches)==1 else x['party'])
    w=x.get('window_advantage') or {}
    rows.append(dict(name=name,face=face,state=x['state'],party=x['party'],chamber=chamber.title(),date=d,trade=x['transaction_date'],ticker=x['ticker'],asset=x['asset_name'],side='Buy' if side=='Purchase' else 'Sell',low=x['amount_range_low'],high=x['amount_range_high'],owner=x['owner'],url=x['doc_url'],entry=w.get('p_file'),before=w.get('p_trade'),last=w.get('p_current')))
assert len(rows)>100
def portrait(id):
    path=pathlib.Path('public/faces/'+id+'.jpg')
    if path.exists():return
    for url in [f'https://unitedstates.github.io/images/congress/225x275/{id}.jpg',f'https://bioguide.congress.gov/bioguide/photo/{id[0]}/{id}.jpg']:
        try:
            r=requests.get(url,timeout=10)
            if r.content.startswith(b'\xff\xd8'):
                path.write_bytes(r.content)
                return
        except requests.RequestException:pass
    print('No photo',photos[id])
with concurrent.futures.ThreadPoolExecutor(10) as pool:list(pool.map(portrait,photos))
for t in rows:
    if not pathlib.Path('public/faces/'+t['face']+'.jpg').exists():t['face']=''
rows.sort(key=lambda t:t['date'],reverse=True)
print(len(rows),set(t['name'] for t in rows if not t['face']))
for p in identities.values():
    if not pathlib.Path('public/faces/'+p['face']+'.jpg').exists():p['face']=''
for t in rows:
    t['party']=next(p['party'] for p in identities.values() if p['name']==t['name'])
pathlib.Path('identities.json').write_text(json.dumps(identities,indent=2))
pathlib.Path('public/data.json').write_text(json.dumps(dict(asOf=today,rows=rows),separators=(',',':')))
