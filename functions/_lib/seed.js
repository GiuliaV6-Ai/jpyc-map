// リポジトリに既にある登録用データ。Firestore が割り当て超過のときの控え。
import batch1 from "../../import/batch1.json" with { type: "json" };
import batch2 from "../../import/batch2.json" with { type: "json" };
import batch3 from "../../import/batch3.json" with { type: "json" };

export function seedRecords() {
  const spots = [];
  const online = [];
  const seen = new Set();
  for (const batch of [batch1, batch2, batch3]) {
    for (const it of batch.items || []) {
      if (it.kind === "online") {
        const url = String(it.url || "");
        const key = "o:" + url;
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
