from pathlib import Path
root=Path('dist')
base='https://hetevordner-plus.leanwalnut10.chatgpt.site'
pages=[
('Instagram','հետևորդներ և լայքեր','Էջի հղումը սովորաբար ավարտվում է օգտանունով։ Եթե հղման մեջ կա /p/ կամ /reel/, այն տանում է կոնկրետ հրապարակման։','Reels-ի դիտումը չի նշանակում, որ դիտողը հետևել է էջին։ Համեմատիր նույն ժամանակահատվածի էջի այցելություններն ու նոր հետևորդների թիվը։'),
('TikTok','դիտումներ և հետևորդներ','Էջի հասցեում փնտրիր @ նշանը և օգտանունը։ Տեսանյութի ամբողջական հղման մեջ սովորաբար կա նաև /video/ և թիվ։','Երկու տեսանյութ համեմատելիս հաշվի առ դրանց տևողությունը։ Դիտումների կողքին նայիր նաև, թե մարդկանց որ մասն է տեսանյութը դիտել մինչև վերջ։'),
('Telegram','բաժանորդներ և դիտումներ','Հանրային ալիքի հասցեն ունի t.me/անուն ձևը։ Գրառման հղման վերջում կա նաև գրառման համարը։ Մի տեղադրիր մասնավոր հրավերի հղում։','Գրառումների դիտումները համեմատիր հրապարակումից նույնքան ժամանակ անց, օրինակ՝ 24 ժամ հետո։ Արձագանքների քանակը դիտարկիր առանձին։'),
('YouTube','բաժանորդներ և դիտումներ','Ալիքի համար պատճենիր @անուն պարունակող հասցեն։ Առանձին տեսանյութի կամ Shorts-ի դեպքում բացիր տեսանյութը և ընտրիր «Կիսվել»։','Ալիքի բաժանորդներն ու տեսանյութի դիտումները տարբեր ցուցանիշներ են։ Դիտման ընդհանուր ժամանակը կախված է նաև նրանից, թե որքան երկար են մարդիկ դիտում տեսանյութը։'),
('Facebook','հետևորդներ և կիսումներ','Էջի հղումը պատճենիր հենց էջից։ Առանձին գրառման հղումը ստանալու համար բացիր գրառումը՝ սեղմելով հրապարակման ամսաթվի վրա։','Կիսումների թիվը ցույց է տալիս գործողությունների քանակը։ Նոր մարդկանց հասնելու արդյունքը գնահատելու համար համեմատիր նաև հրապարակումների հասանելիությունը։')]
links=''.join(f'<a href="{n.lower()}.html">{n}</a>' for n,*_ in pages)
src=(root/'index.html').read_text().split('<!--guides-->')[0]
if '</main>' in src: src=src.split('</main>')[0]
tail=(root/'index.html').read_text().split('</main>')[-1]
(root/'index.html').write_text(src+'<!--guides--><section id="guides"><h2>Սոցցանցերի ուղեցույցներ</h2><div class="links">'+links+'</div></section></main>'+tail)
urls=[base+'/']
for i,(n,k,a,b) in enumerate(pages):
 file=n.lower()+'.html'
 urls.append(base+'/'+file)
 (root/file).write_text(f'''<!doctype html><html lang="hy"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{n} | {k.capitalize()} Հայաստանում · Hetevordner+</title><meta name="description" content="{a}"><link rel="canonical" href="{base}/{file}"><link rel="stylesheet" href="style.css"><link rel="icon" href="icon.svg"></head><body><header><div class="wrap row"><a class="logo" href="./"><img src="icon.svg" width="39" alt="">Hetevordner<b>+</b></a></div></header><main class="wrap guide"><h1>{n}<br><em>{k}</em></h1><h2>Ո՞ր հղումն ընտրել</h2><p>{a}</p><h2>Ինչպե՞ս գնահատել արդյունքը</h2><p>{b}</p><a class="primary" href="./?network={i}#order">Հաշվել գինը դրամով</a><div class="links">{links}</div></main></body></html>''')
(root/'sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+u+'</loc></url>' for u in urls)+'</urlset>')
