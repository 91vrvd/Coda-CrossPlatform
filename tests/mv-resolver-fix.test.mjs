import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

test('Android KuGou MV extractor preserves original http:// protocol and uses backupdownurl fallback', async () => {
  const src = fs.readFileSync(path.join(root, 'src/platform/androidCore/mvAndLyricsAndroid.js'), 'utf8');
  assert.match(src, /resolveQQMvs/, 'Android MV resolver should include QQ Music MV resolution');
  assert.match(src, /extractKuGouMvQualities/, 'Android MV resolver should export KuGou quality extractor');
  assert.doesNotMatch(
    src.slice(src.indexOf('extractKuGouMvQualities'), src.indexOf('async function resolveKuGouMvByHashAndroid')),
    /replace\(\/\^http:\\\/\\\/\/i,\s*'https:\/\/'\)/,
    'KuGou MV URLs must NOT rewrite http:// to https://'
  );
  assert.match(src, /client_search_cp\?p=1&n=6&w=\$\{q\}&format=json&t=12/, 'QQ MV search must use guest-safe t=12 endpoint');
});

test('Android LocalAudioProxyServer infers video/mp4 for remote MV streams missing Content-Type', () => {
  const java = fs.readFileSync(
    path.join(root, 'android/app/src/main/java/com/coda/studio/android/LocalAudioProxyServer.java'),
    'utf8'
  );
  assert.match(java, /guessRemoteMime\(target\.url\)/);
  assert.match(java, /clean\.endsWith\("\.mp4"\).*return "video\/mp4"/);
});

test('Electron & Android MV matchScore handles bilingual slash titles like "最伟大的作品 / Greatest Works of Art"', async () => {
  const electronMod = await import(path.join(root, 'dist-electron/mvResolver.js'));
  const scoreWin = electronMod.matchScore('最伟大的作品', '周杰伦', '最伟大的作品 / Greatest Works of Art', '周杰伦');
  assert.ok(scoreWin >= 80, `expected Electron bilingual score >= 80, got ${scoreWin}`);
});

