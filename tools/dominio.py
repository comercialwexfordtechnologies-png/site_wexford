"""Troca o endereço oficial do site em todos os lugares que o Google e as redes sociais leem.
Uso (na raiz do site):  python3 tools/dominio.py www.seudominio.com.br
Altera: canonical, Open Graph, dados estruturados, sitemap.xml e robots.txt, e cria em vercel.json
o redirecionamento permanente do endereço antigo (sitewexford.vercel.app) para o novo."""
import json, re, sys
ANTIGO = 'sitewexford.vercel.app'
novo = sys.argv[1].strip().lower() if len(sys.argv) == 2 else ''
if not re.fullmatch(r'([a-z0-9-]+\.)+[a-z]{2,}', novo) or novo == ANTIGO:
    sys.exit('Informe só o domínio, sem https:// e sem barra. Ex.: www.seudominio.com.br')
for f in ('index.html', 'imobiliarias.html', 'privacidade.html', 'sitemap.xml', 'robots.txt'):
    s = open(f, encoding='utf-8').read()
    n = s.count('https://' + ANTIGO)
    open(f, 'w', encoding='utf-8').write(s.replace('https://' + ANTIGO, 'https://' + novo))
    print(f, n, 'trocas')
v = json.load(open('vercel.json', encoding='utf-8'))
v['redirects'] = [{'source': '/:path*', 'has': [{'type': 'host', 'value': ANTIGO}], 'destination': 'https://' + novo + '/:path*', 'permanent': True}]
open('vercel.json', 'w', encoding='utf-8').write(json.dumps(v, indent=2, ensure_ascii=False) + '\n')
print('vercel.json: redirecionamento criado')
