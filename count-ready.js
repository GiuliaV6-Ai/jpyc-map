// 最初の正式な件数が出るまで、古い件数を出さない。
// オフラインか、待ち時間を過ぎたときは保存済みの件数に戻す。
export function countIsReady({ remotePending, authoritative, offline, timedOut }) {
  if (!remotePending) return true;
  return !!(authoritative || offline || timedOut);
}
