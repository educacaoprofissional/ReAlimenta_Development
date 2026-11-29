# ReAlimenta • Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica: Profa. Me. Mônica de Souza Oliveira do Nascimento • 2026
# Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
import sys,zipfile,xml.etree.ElementTree as ET
ns={'s':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
with zipfile.ZipFile(sys.argv[1]) as z:
    if sum(i.file_size for i in z.infolist())>20*1024*1024: raise ValueError('XLSX expandido muito grande')
    strings=[]
    if 'xl/sharedStrings.xml' in z.namelist():
        strings=[''.join(t.text or '' for t in s.findall('.//s:t',ns)) for s in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('s:si',ns)]
    for name in sorted(n for n in z.namelist() if n.startswith('xl/worksheets/sheet') and n.endswith('.xml')):
        print(name)
        for row in ET.fromstring(z.read(name)).findall('.//s:row',ns):
            vals=[]
            for c in row.findall('s:c',ns):
                v=c.findtext('s:v',default='',namespaces=ns)
                if c.get('t')=='s': v=strings[int(v)] if v else ''
                if c.get('t')=='inlineStr': v=''.join(t.text or '' for t in c.findall('.//s:t',ns))
                vals.append(c.get('r','')+': '+v)
            print(' | '.join(vals))
        print('\f',end='')
