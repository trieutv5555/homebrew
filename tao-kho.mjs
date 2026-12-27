// node tao-kho.mjs   tạo lại manifest.json của từng app, apps.json chung và bảng trong README.md
// GitHub Actions tự chạy mỗi khi thư mục apps/ thay đổi.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BASE = 'https://raw.githubusercontent.com/trieutv5555/homebrew/main/';
const link = (file) => BASE + file.split('/').map(encodeURIComponent).join('/');
const writeJson = (file, data) =>
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');

function compareVersions(a, b) {
  const [x, y] = [a, b].map((version) => version.split('.').map(Number));
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const difference = (x[i] || 0) - (y[i] || 0);
    if (difference) return difference;
  }
  return 0;
}

/** Đọc appinfo.json và icon ngay trong file .ipk, không dựa vào tên file. */
function readIpk(file) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ipk-'));
  try {
    execFileSync('ar', ['x', path.resolve(file)], { cwd: temp });
    execFileSync('tar', ['xzf', 'data.tar.gz'], { cwd: temp });
    const apps = path.join(temp, 'usr/palm/applications');
    const dir = path.join(apps, fs.readdirSync(apps)[0]);
    const info = JSON.parse(fs.readFileSync(path.join(dir, 'appinfo.json'), 'utf8'));
    const icon = path.join(dir, info.largeIcon || info.icon);
    return { file, info, icon: fs.existsSync(icon) ? fs.readFileSync(icon) : null };
  } catch (err) {
    throw new Error(`${file}: không đọc được file .ipk (${err.message})`);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}

function buildApp(name) {
  const dir = `apps/${name}`;
  const found = fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.ipk'))
    .map((file) => readIpk(`${dir}/${file}`))
    .sort((a, b) => compareVersions(b.info.version, a.info.version));
  if (!found.length) throw new Error(`${dir}: chưa có file .ipk`);

  const [newest, ...old] = found;
  const { info } = newest;
  for (const { file, info: other } of old) {
    if (other.id !== info.id) throw new Error(`${dir}: có hai app khác nhau`);
    if (other.version === info.version) {
      throw new Error(`${dir}: có hai file cùng bản ${info.version}, hãy xoá bớt một file`);
    }
    fs.rmSync(file);
  }

  // App mới: lấy tên, mô tả và icon trong file .ipk. Có thể sửa lại sau.
  if (!fs.existsSync(`${dir}/app.json`)) {
    writeJson(`${dir}/app.json`, {
      title: info.title,
      description: info.appDescription || info.title,
      sourceUrl: 'https://github.com/trieutv5555/homebrew',
    });
  }
  if (!fs.existsSync(`${dir}/icon.png`)) {
    if (!newest.icon) throw new Error(`${dir}: thiếu icon.png`);
    fs.writeFileSync(`${dir}/icon.png`, newest.icon);
  }

  const app = JSON.parse(fs.readFileSync(`${dir}/app.json`, 'utf8'));
  const sha256 = createHash('sha256').update(fs.readFileSync(newest.file)).digest('hex');
  // Link đầy đủ: Homebrew Channel ghép sai link .ipk khi manifestUrl là link ngắn.
  const manifest = {
    id: info.id,
    version: info.version,
    type: 'web',
    title: app.title,
    appDescription: app.description,
    iconUri: link(`${dir}/icon.png`),
    sourceUrl: app.sourceUrl,
    rootRequired: false,
    ipkUrl: link(newest.file),
    ipkHash: { sha256 },
  };
  writeJson(`${dir}/manifest.json`, manifest);
  return { dir, manifest };
}

const apps = fs
  .readdirSync('apps', { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map(({ name }) => name)
  .sort()
  .map(buildApp);

const ids = apps.map(({ manifest }) => manifest.id);
const repeated = ids.find((id, i) => ids.indexOf(id) !== i);
if (repeated) throw new Error(`App ${repeated} nằm ở hai thư mục`);

writeJson('apps.json', {
  paging: { page: 1, count: apps.length, maxPage: 1, itemsTotal: apps.length },
  packages: apps.map(({ dir, manifest }) => ({
    id: manifest.id,
    title: manifest.title,
    iconUri: manifest.iconUri,
    manifestUrl: link(`${dir}/manifest.json`),
    shortDescription: manifest.appDescription,
  })),
});

const table = [
  '| App | Bản | Cập nhật |',
  '|---|---|---|',
  ...apps.map(
    ({ dir, manifest }) =>
      `| ${manifest.title} | ${manifest.version} | [Tải file .ipk lên](https://github.com/trieutv5555/homebrew/upload/main/${dir}) |`,
  ),
].join('\n');
const readme = fs.readFileSync('README.md', 'utf8');
fs.writeFileSync(
  'README.md',
  readme.replace(/(<!-- apps -->\n)[\s\S]*(<!-- \/apps -->)/, (_, start, end) => `${start}${table}\n${end}`),
);
console.log(apps.map(({ manifest }) => `${manifest.title} ${manifest.version}`).join('\n'));
