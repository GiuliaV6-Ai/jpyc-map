// リポジトリに既にある登録用データ。Firestore が割り当て超過のときの控え。
// Pages のバンドラは JSON の import 属性を受け付けないので、手元ではファイルを読み、
// 公開環境では同じ JSON（/import/batch*.json）を取る。
const FILES = ["batch1.json", "batch2.json", "batch3.json"];

async function loadOne(name, origin) {
  try {
    const node = ["node:", "module"].join("");
    const { createRequire } = await import(node);
    const { fileURLToPath } = await import(["node:", "url"].join(""));
    const { dirname, join } = await import(["node:", "path"].join(""));
    const require = createRequire(import.meta.url);
    const file = join(dirname(fileURLToPath(import.meta.url)), "../../import", name);
    return require(file);
  } catch {
    if (!origin) throw new Error("seed file unavailable");
    const res = await fetch(new URL("/import/" + name, origin));
    if (!res.ok) throw new Error("seed " + res.status);
    return res.json();
  }
}

export async function seedRecords(origin) {
  const batches = [];
  for (const name of FILES) batches.push(await loadOne(name, origin));
  const spots = [];
  const online = [];
  const seen = new Set();
  for (const batch of batches) {
    for (const it of batch.items || []) {
      if (it.kind === "online") {
        const key = "o:" + String(it.url || "");
        if (seen.has(key)) continue;
        seen.add(key);
        online.push(it);
      } else if (it.kind === "spot") {
        const key = "s:" + String(it.name || "") + "\n" + String(it.addr || "");
        if (seen.has(key)) continue;
        seen.add(key);
        spots.push(it);
      }
    }
  }
  return { spots, online };
}
