# RAY_Archives

アイドルグループ **RAY** の活動記録をまとめた非公式アーカイブです。

**公開サイト：https://hamaboh.github.io/RAY_Archives/**

## 閲覧できる情報

- [プロフィール](https://hamaboh.github.io/RAY_Archives/profile.html)（アカウント・体制・衣装・活動形態）
- [沿革](https://hamaboh.github.io/RAY_Archives/history.html)
- [イベント出演情報](https://hamaboh.github.io/RAY_Archives/events.html)（アーティスト・年・体制・カテゴリー・企画、詳細・セットリスト）
- [楽曲情報](https://hamaboh.github.io/RAY_Archives/music.html)
- [ディスコグラフィー](https://hamaboh.github.io/RAY_Archives/discography.html)
- [メディア](https://hamaboh.github.io/RAY_Archives/media.html)（アーティスト・カテゴリー）
- [グッズ](https://hamaboh.github.io/RAY_Archives/goods.html)
- [セットリスト統計](https://hamaboh.github.io/RAY_Archives/statistics.html)
- [collections](https://hamaboh.github.io/RAY_Archives/collections.html)

## 日常運用（管理者向け）

1. 非公開の管理用Googleスプレッドシートに情報を追加・更新する。
2. カテゴリー・企画は管理者が手動で登録する。メディアのカテゴリーが空欄の場合、サイト上のみ暫定的に「その他」として表示する。
3. GitHub Actionsの [RAY Archives update](https://github.com/Hamaboh/RAY_Archives/actions/workflows/ray-archives.yml) が定期的にデータを取得し、検証に通ったデータを公開する。予定は毎日03:17（日本時間）だが、GitHub側の処理状況により遅れる場合がある。
4. 即時反映が必要な場合は Actions → RAY Archives update → Run workflow → main を選択し、validate_only のチェックを外して実行する。sync / deploy の両方が成功したことを確認する。検証だけ行う場合は validate_only をオンにする。

## データの取扱いと安全性

- 原本のスプレッドシートは一般公開しない。公開サイトへ必要な項目だけを同期する。
- GitHub ActionsはGoogle Cloud Workload Identity Federationによる短命トークンを使用し、Sheets APIの読み取り専用スコープで取得する。原本の編集権限は必要ない。
- 原本、認証情報、全シートのエクスポート、公開対象外の情報は公開用の成果物に含めない。公開されたデータ・URLは一般閲覧できるため、公開対象列への入力内容に注意する。
- イベントとセットリストはイベントIDで紐づける。既存のイベントIDを安易に変更しない。列の追加や移動・見出しの変更、イベントIDの変更には同期処理の見直しが必要な場合がある。
- 取り込み時にヘッダー、IDの重複、セットリストの参照、削除・採番変更などを検証する。検証に失敗した場合は公開処理を行わず、直前の公開サイトを維持する。エラーはActionsの該当実行のログで確認する。
- 旧ページへのロールバック用ワークフローは通常運用では実行しない。

## 設計・保守

現行のソースは `events/design-preview/` にあります。公開作業は `.github/workflows/ray-archives.yml` が担当します。手動で生成データを変更したり、旧版の取り込みスクリプトを実行したりしないでください。

検証用のコマンド（Node.js 22）:

```sh
cd events/design-preview
node verify-preview.cjs
node build-release.cjs
node prepare-public.cjs --check
```

デザイン確認用の `release-preview/` は検索エンジンによるインデックス登録を抑止し、公開用の成果物は明示的な許可リストから生成します。

本サイトは非公式のファンによるアーカイブです。掲載情報は公式の発信元・原資料を参照してください。
