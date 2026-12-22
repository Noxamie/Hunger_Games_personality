from partial import partial
import json
def lines(f):return open(f).read().strip().splitlines()
def write(f,obj):json.dump(obj,open(f+'.json','w'),ensure_ascii=False,indent=1)
traits=[l.split('|') for l in lines('traits')]
write('client/src/traits',traits)
people=[]
research=open('CHARACTER_RESEARCH.md','w')
credits=open('IMAGE_CREDITS.md','w')
print('# Original art\n\nOpenAI ImageGen for PANEM, selected and cropped for this project. Generated illustrations, no film stills or actor photos. Use subject to [OpenAI terms](https://openai.com/policies/terms-of-use/) and underlying third-party rights. No exclusive rights claimed. eclipse.webp — city under an eclipse. mark.svg — original vector emblem by project. Fontsource fonts under OFL.\n',file=credits)
print("## PANEM 1.1\n\nAll 38 entries below retain the original artwork. No screen photos. [Lionsgate Terms §§5.1, 12.2](https://www.lionsgate.com/legal/terms-of-use) grant personal display, not redistribution as portraits or downloadable cards. [Scholastic](https://www.scholastic.com/terms.htm) does not supply a public reuse license here. [Film site](https://www.hungergames.movie/) lists shareable art including Wyatt and Ampert. Sharing an official link does not establish a right to rehost or crop its image. Each original square WebP is also used for the thumbnail, vertical 4:5 crop and export. No separately licensed wide stills. All are artistic interpretations, not casting references.\n",file=credits)
print('# Каталог · литературная интерпретация\n\nПервая фраза задаёт наблюдаемую роль. Все выводы о мотивах, противоречиях и развитии — литературная интерпретация. Баллы являются гипотезами. Коды книг раскрыты в SOURCES.md.\n',file=research)
for i,(l,en) in enumerate(zip(lines('people'),lines('names'))):
 ru,b,s,p,e,f,g=l.split('|')
 s=s.split()
 s[2]='89879194 98949192 58787648 67688557 87768184 68667536 44567356 88867182 98849091 87757183 7-----8- 56585647 66553264 56585858 35384827 78886274 22363716 33464636 78764375 98869091 22293918 43484839 87655186 99939091 98764194 21274919 67754465 ---5---6 -----6-- 88878284 68776365 89947183 7-----7- ----7--- ------5- ----7--- 66577557 -------7'.split()[i]
 v=[int(x)*10 if x!='-' else None for x in ''.join(s)]
 assert len(v)==32
 rated=None not in v
 c=0 if not rated else .9 if i in [0,1,2,3,20,21,22,29] else .55 if i in [9,12,16,17,19,26,31,36] else .72
 if i in partial:
  p,e,f,g,notes=partial[i]
  c=round(sum(x[1] for x in notes.values())/len(notes)/100,3)
  v=[notes[j][0] if j in notes else None for j in range(1,33)]
 rel=[partial[i][4][j+1][1]/100 if i in partial and x else round(c*(.65+abs(x-50)/120)+1e-10,2) if x else 0 for j,x in enumerate(v)]
 print(f'## {ru} / {en} · B{b} · '+('рейтинг' if rated else 'рейтинг · ограниченные сведения')+f'\n\n{p} {f}\n',file=research)
 print(f'- {i}.webp · B{b} · alt: {ru} / {en}',file=credits)
 people.append(dict(id=i,name=[ru,en],book=int(b),intro=[p,e],canon=[f,g],confidence=c,v=v,rel=rel))
write('client/src/cast',people)
write('CHARACTER_PROFILES',[dict(**o,dimensions=[dict(axis=t[0],value=x,weight=round(1+abs(x-50)/100,2) if x else 0,confidence=o['rel'][j],source='SOURCES.md B'+str(o['book']),reason=('Гипотеза. '+partial[o['id']][4][j+1][2]) if o['id'] in partial and x else 'Литературная интерпретация. '+o['intro'][0]+' Полюс гипотезы: '+(t[4] if x>50 else t[2] if x<50 else 'зависит от контекста') if x else 'Недостаточно данных',caveat=o['canon'][0]+' Ситуация может отражать роль, а не устойчивую черту.') for j,(x,t) in enumerate(zip(o['v'],traits))]) for o in people])
qs=[]
for i,l in enumerate(lines('questions')):
 a,r,e,*opts=l.split('|')
 weights=[1,1] if len(opts)==4 else [.66]*3 if len(opts)==6 else [1,.55]
 if i+1 in [7,10,13,16,33,35,36,52,58,68,85,86,91,95,96,97]:weights=[1,0]
 if i+1 in [8,26,30,38,51,54,56,59,71,72,78,94,98]:weights=[1,.75]
 qs.append(dict(id=i,weights=weights,axes=list(map(int,a.split())),q=[r,e],options=[opts[j:j+2] for j in range(0,len(opts),2)]))
assert len(qs)==100
write('QUESTION_BANK',qs)
write('client/src/rules',[[list(map(int,k.split())),[r,e]] for k,r,e in [l.split('|') for l in lines('rules')]])
