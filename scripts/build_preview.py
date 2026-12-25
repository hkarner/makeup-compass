"""Generate the standalone, browser-only site from the original quiz and rule lookup.
No third-party dependencies or network access are required.
"""
import ast, base64, json, textwrap, re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def source(name): return ast.parse((ROOT/name).read_text())
def value(n): return ast.literal_eval(n)
questions=[]
for n in sorted(ast.walk(source('app.py')),key=lambda n:getattr(n,'lineno',0)):
    if not isinstance(n,ast.Assign) or not isinstance(n.value,ast.Call): continue
    c=n.value
    if not isinstance(c.func,ast.Attribute) or c.func.attr!='radio': continue
    k=n.targets[0].id
    if k=='page': continue
    kw={p.arg:p.value for p in c.keywords}
    opts=value(kw['options'])
    labels=value(kw['format_func'].body.value) if 'format_func' in kw else dict(zip(opts,opts))
    help=value(kw['help']) if 'help' in kw else ''
    title=value(c.args[0])
    default=opts[value(kw['index']) if 'index' in kw else 0]
    if k=='lid_discoloration_answer':
        k='lid_discoloration'; labels=dict(zip(['none','partial','full'],opts)); opts=list(labels); default='none'
        help='Check in natural light whether you see discoloration on the eyelid as well as underneath. Color and placement help refine your makeup guidance.'
    if k=='undertone': help="Check the inside of your wrist in natural light. Green veins may suggest warm; blue/purple may suggest cool; a mix may suggest neutral. Try holding white and then cream paper near your bare face: white may favor cool, cream may favor warm. Jewelry is only a clue, not a requirement."
    if k=='contrast': help="Contrast is the light-dark difference between your skin and your features, not how dark your features are on their own. Dark hair and eyes on medium skin may be medium or medium-high. Use a no-makeup photo in natural light; medium is a reasonable starting point if unsure."
    questions.append(dict(key=k,title=title,help=help,options=[{'value':o,'label':labels[o]} for o in opts],default=default))
def text_blocks(file):
    out=[]
    def walk(nodes):
        for n in nodes:
            if isinstance(n,ast.With):
                c=n.items[0].context_expr
                if isinstance(c,ast.Call) and getattr(c.func,'attr','')=='expander':
                    chunks=[textwrap.dedent(value(s.value.args[0])).strip() for s in n.body if isinstance(s,ast.Expr) and isinstance(s.value,ast.Call) and getattr(s.value.func,'attr','')=='markdown']
                    out.append({'type':'detail','title':value(c.args[0]),'text':'\n\n'.join(chunks)})
            elif isinstance(n,ast.Expr) and isinstance(n.value,ast.Call):
                c=n.value; name=getattr(c.func,'attr','')
                if name in ('title','caption','subheader','markdown','divider'):
                    out.append({'type':name,'text':textwrap.dedent(value(c.args[0])).strip() if c.args else ''})
            elif isinstance(n,ast.FunctionDef): walk(n.body)
    walk(source(file).body); return out
about=text_blocks('about_page.py')
for item in about:
    item['text']=item['text'].replace('asks 7 questions','asks 10 questions').replace('why these 7 questions','why these 10 questions').replace('- **At the Store**','- **Lashes & Mascara** — formula, curl, shade, density and placement guidance\n- **At the Store**').replace('---\n\n## How the recommendations are generated','### Lash characteristics\nLash curl, color and density refine mascara formula, shade and application. Follow-up questions on eye shape and discoloration help tailor placement.\n\n---\n\n## How the recommendations are generated').replace('No data is collected or stored. Your quiz answers never leave your browser session.','The quiz and downloads run locally in your browser. No accounts, analytics, API requests or database are used by the app. Answers and optional product notes are held only in memory until you refresh or close the page. If you share a downloaded file with another service, that service’s privacy policy applies.')
skill={}
for n in ast.walk(source('skill_page.py')):
    if isinstance(n,ast.Assign) and isinstance(n.targets[0],ast.Name) and n.targets[0].id in ('depth_labels','undertone_blocks','depth_notes','contrast_blocks','eye_blocks','dark_circle_blocks','coverage_blocks','mascara_curl_blocks','mascara_density_notes','mascara_color_notes','swatch_prompts'):
        skill[n.targets[0].id]=value(n.value)
# Existing skill lip text contradicted original results and omitted full-two-toned.
# Use the exact personalized lips rule instead of a second divergent copy.
assets=json.loads((ROOT/'web-src/assets.json').read_text())
from export_web_rules import export_rules
rules=export_rules()
# Deduplicate text fragments to reduce the standalone HTML size without a browser decompressor.
chunks, seen = [], {}
def pack(text):
    result=[]
    for chunk in re.split(r"(\n+)", text):
        if chunk not in seen:
            seen[chunk]=len(chunks)
            chunks.append(chunk)
        result.append(seen[chunk])
    return result
for table in rules['sections'].values():
    table['texts']=[pack(s) for s in table['texts']]
rules['chunks']=chunks
data=dict(questions=questions,reference=text_blocks('makeup_101.py'),about=about,skill=skill,assets=assets,rules=rules)
js='const DATA = '+json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+';\n'
template=(ROOT/'web-src/template.html').read_text()
style=(ROOT/'web-src/styles.css').read_text()
app=(ROOT/'web-src/app.js').read_text()
out=template.replace('/* INLINE_STYLE */',style).replace('/* INLINE_DATA */',js).replace('/* INLINE_APP */',app)
(ROOT/'web').mkdir(exist_ok=True)
(ROOT/'web/index.html').write_text(out)
print(f'Built {len(out.encode()):,} byte standalone site.')
