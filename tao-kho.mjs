// node tao-kho.mjs   tạo lại manifest.json của từng app và apps.json chung từ thư mục apps/
import { createHash } from 'node:crypto';
import fs from 'node:fs';

const BASE = 'https://raw.githubusercontent.com/trieutv5555/homebrew/main/';
const writeJson = (file, data) =>
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');

const packages = fs.readdirSync('apps').sort().map((name) => {
  const dir = `apps/${name}`;
  const files = fs.readdirSync(dir).filter((file) => file.endsWith('.ipk'));
  if (files.length !== 1) throw new Error(`${dir}: cần đúng một file .ipk`);
  const match = /^(.+)_(\d+(?:\.\d+)+)_all\.ipk$/.exec(files[0]);
  if (!match) throw new Error(`${dir}: tên file phải có dạng id_phiên-bản_all.ipk`);
  const [ipk, id, version] = match;
  const app = JSON.parse(fs.readFileSync(`${dir}/app.json`, 'utf8'));
  const sha256 = createHash('sha256').update(fs.readFileSync(`${dir}/${ipk}`)).digest('hex');

  // Link đầy đủ: Homebrew Channel ghép sai link .ipk khi manifestUrl là link ngắn.
  writeJson(`${dir}/manifest.json`, {
    id,
    version,
    type: 'web',
    title: app.title,
    appDescription: app.description,
    iconUri: `${BASE}${dir}/icon.png`,
    sourceUrl: app.sourceUrl,
    rootRequired: false,
    ipkUrl: `${BASE}${dir}/${ipk}`,
    ipkHash: { sha256 },
  });
  return {
    id,
    title: app.title,
    iconUri: `${BASE}${dir}/icon.png`,
    manifestUrl: `${BASE}${dir}/manifest.json`,
    shortDescription: app.description,
  };
});

writeJson('apps.json', {
  paging: { page: 1, count: packages.length, maxPage: 1, itemsTotal: packages.length },
  packages,
});
console.log(packages.map(({ title }) => title).join('\n'));
