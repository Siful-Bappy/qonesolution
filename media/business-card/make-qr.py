# Makes qr.png: a contact card (vCard) that phones save with one scan. Reads card.json.
import json, os, qrcode
here = os.path.dirname(os.path.abspath(__file__))
# CARD=people/xyz.json and OUT=folder, same as build-card.mjs
c = json.load(open(os.path.join(here, os.environ.get('CARD', 'card.json')), encoding='utf-8'))
out = os.path.join(here, os.environ.get('OUT', '.')); os.makedirs(out, exist_ok=True)
name = c['name'] if c['name'] != 'Your Name' else c['company']
v = ['BEGIN:VCARD', 'VERSION:3.0', f'FN:{name}', f"ORG:{c['company']}", f"TITLE:{c['title']}"]
v += [f'TEL:{p[1].replace(" ", "").replace("-", "")}' for p in c['phones']]
v += [f"EMAIL:{c['email']}", f"URL:https://{c['web']}", 'END:VCARD']
q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_L, border=2, box_size=24)
q.add_data('\n'.join(v)); q.make(fit=True)
q.make_image(fill_color='#0a1430', back_color='white').save(os.path.join(out, 'qr.png'))
print('qr modules', q.modules_count)
