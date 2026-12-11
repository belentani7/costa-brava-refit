import json, pathlib, random, re, unicodedata
from collections import Counter
p=pathlib.Path(__file__).parent
rows={}
for line in (p/'corpus.txt').read_text().splitlines():
 if not line or line.startswith('#'):continue
 l,i,q,a=line.split('|',3); rows.setdefault(l,{})[i]={'queries':[x for x in q.split('~') if x],'answer':a}
ui=json.loads((p/'ui.json').read_text()); assert set(rows)==set(ui)
assert all(set(v)==set(rows['es']) for v in rows.values())
# Additional common natural abbreviations and colloquial aliases, not generated from test variants.
extra={'es':{'greet':['hola','buenas'],'price':['precio','cuanto vale','cuanto sale','cuanto es','q precio','precio x persona'],'booking':['reservar','reserva','kiero reservar'],'party':['despedida','despedida de soltera','fiesta','party boat'],'boarding':['embarque','donde queda','donde salis'],'availability':['disponible','hay hueco','hay sitio'],'group':['somos 12','grupo'],'contact':['telefono','whatsapp'],'cancel':['cancelar','reembolso'],'food':['bbq','comida','bebidas'],'allergy':['alergia','celiaco'],'access':['discapacidad'],'thanks':['gracias'],'duration':['duracion'],'weather':['lluvia']},'en':{'greet':['hi','hello'],'price':['price','how much','cost','prices'],'booking':['book','booking'],'availability':['available','any tickets'],'party':['hen do','bachelorette','party boat'],'boarding':['where','departure','boarding'],'contact':['phone','whatsapp'],'cancel':['refund','cancel'],'allergy':['allergy','celiac'],'food':['bbq','drinks','food'],'thanks':['thanks','thank you']},'ca':{'greet':['hola','bon dia'],'price':['preu','quant val'],'booking':['reservar'],'thanks':['gracies']},'fr':{'greet':['bonjour','salut'],'price':['prix','combien','tarif'],'booking':['reserver'],'thanks':['merci'],'cancel':['remboursement']},'de':{'greet':['hallo'],'price':['preis','kosten'],'booking':['buchen'],'thanks':['danke']},'it':{'greet':['ciao'],'price':['prezzo'],'booking':['prenotare'],'thanks':['grazie']},'pt':{'greet':['oi','ola'],'price':['preco','valor'],'booking':['reservar'],'thanks':['obrigado','obrigada']},'nl':{'price':['prijs'],'booking':['boeken']},'pl':{'price':['cena'],'booking':['rezerwacja']},'cs':{'price':['cena'],'booking':['rezervace']},'ru':{'price':['цена'],'booking':['бронь']}}
for l,items in extra.items():
 for i,qs in items.items():rows[l][i]['queries']+=qs
# Use unique normalized per-language variants; train/dev sources separated by canonical phrase family.
normalize=lambda s:''.join(c for c in unicodedata.normalize('NFKD',s.lower()) if not unicodedata.combining(c))
r=random.Random(61026); examples=[]; seen=set()
for l,intents in rows.items():
 for i,rec in intents.items():
  for idx,q in enumerate(rec['queries']):
   base=normalize(q); variants=[('original',q),('punctuation',q+'?'),('uppercase',q.upper()),('accentless',base),('spacing',q.replace(' ','  ')),('chat',q+' 🙏')]
   positions=[j for j,c in enumerate(base) if c.isalpha() and j>0 and base[j-1].isalpha()]
   for j in positions[:6]:
    variants += [('deletion',base[:j]+base[j+1:]),('duplication',base[:j]+base[j]+base[j:]),('transpose',base[:j-1]+base[j]+base[j-1]+base[j+1:])]
   for kind,text in variants:
    key=(l,i,text)
    if key in seen:continue
    seen.add(key); examples.append({'language':l,'intent':i,'input':text,'response':rec['answer'],'variant':kind,'family':q,'split':'eval' if idx==2 else 'train'})
(p/'scenarios.jsonl').write_text(''.join(json.dumps(x,ensure_ascii=False)+'\n' for x in examples))
(p/'data.js').write_text('globalThis.CB_CHAT_DATA='+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+';\nglobalThis.CB_CHAT_UI='+json.dumps(ui,ensure_ascii=False,separators=(',',':'))+';\n')
summary={'languages':len(rows),'intents_per_language':len(rows['es'])-1,'canonical_queries':sum(len(rec['queries']) for v in rows.values() for rec in v.values()),'synthetic_examples':len(examples),'by_language':dict(Counter(x['language'] for x in examples)),'note':'Synthetic augmentation; not neural training. Eval split is a phrase family designation, not an independent benchmark because canonical queries remain in runtime index.'}
(p/'corpus-summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2));print(summary)
