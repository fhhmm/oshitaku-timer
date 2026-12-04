# おしたくたいまー

時計＋扇形タイマーの描画と時間ロジックの確認用。仮のタスク3つで動きます。

```
npm install
npm run dev     # 開発サーバー
npm test        # 時間ロジックのテスト
npm run build   # dist/ に静的ファイルを出力
```

実装済み: 時計と扇形、設定画面、localStorage保存と実行状態の復元、タスク終了の音。
画面の常時点灯（Wake Lock）とPWA（オフライン）も実装済み。

## Androidタブレットで使う
1. HTTPSで公開する（GitHub Pagesなど）。`npm run build` の `dist/` を配信する。
2. Chromeで開き、メニューの「アプリをインストール」（または「ホーム画面に追加」）を選ぶ。
3. ホーム画面のアイコンから起動すると、全画面・横固定になる（ブラウザのタブでは固定されない）。
4. 一度開けば、以降はオフラインでも起動する。

画面の常時点灯は、省電力モード等で拒否されることがある。その場合はタブレットの「充電中は画面をオンのままにする」（開発者向けオプション）を併用する。

## GitHub Pagesへの公開
1. ローカルで一度 `npm install` を実行し、できた `package-lock.json` も一緒にコミットする（CIが `npm ci` を使うため必須）。
2. GitHubにリポジトリを作って `main` ブランチにpushする。
3. リポジトリの Settings → Pages → Build and deployment → Source を **GitHub Actions** にする。
4. pushのたびに `.github/workflows/deploy.yml` がテスト・ビルド・公開を行う。公開URLは `https://<ユーザー名>.github.io/<リポジトリ名>/`。

`vite.config.ts` は `base: './'` なので、リポジトリ名に関わらず設定変更は不要。

### 公開後の確認
- Android Chromeでそのまま開いて動く（HTTPSなのでWake Lock・PWAが有効）
- 「アプリをインストール」でホーム画面に追加でき、起動すると全画面・横固定になる
- 機内モードにしてアプリを起動しても動く（初回に開いた時にキャッシュされる）
- ビルドを更新して再公開すると、次回起動時に新しい版へ自動で切り替わる（`autoUpdate`）
