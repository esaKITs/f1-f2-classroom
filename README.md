# F1–F2 Classroom v1.3.1

[公開ページを開く](https://esakits.github.io/f1-f2-classroom/) · [変更履歴](CHANGELOG.md) · [検証記録](TEST_REPORT.md)

学生が Praat などで測った F1・F2 を Hz で入力し、母音空間に重ねて比較する授業用ツールです。ヘッダーの「EN」「日本語」で言語を切り替えられます。

## 授業を始める

1. 「＋ 新しい授業を作る」で授業名を入力します。
2. 日本語5母音、米国英語の短母音・長母音から音素を押します。「すべて追加」で各セットをまとめて追加できます。「＋ 音素を直接入力」も使えます。
3. 語・項目を必要に応じて入力します。同じ音素を複数回押すと、語ごとに別の行を作れます。行をドラッグするか、↑・↓で順番を変更します。
4. 「授業を開始」→「学生を招待」で QR コードを見せるか、参加者URLを配布します。授業コードだけを伝えても参加できます。

| 測定項目 | 音素 | 語・項目 | Model F1 (Hz) | Model F2 (Hz) |
| --- | --- | --- | --- | --- |
| 1 | /iː/ | sheep | 300 | 2400 |
| 2 | /ɪ/ | ship | | |
| 3 | /i/ | beat | | |
| 4 | /i/ | seat | | |

モデル値は入力例です。各行で両方を空欄にすることもできます。モデルは中抜きのひし形で描画し、クラス平均や人数には含めません。教師画面の「◇ モデル値」で表示を切り替え、学生への表示は「授業設定」で選びます。

## 授業中と終了後

| したいこと | 操作 |
| --- | --- |
| 入力状況を確認する | 授業名の横の「参加者」を押します。人数は1件以上送信したブラウザーの数です。 |
| 一人ずつアドバイスする | グラフ上の「話者を選ぶ」でIDを選び、「次」で次の学生へ進みます。全画面でも操作できます。 |
| 項目や順番を変える | 「測定項目」で編集し、「変更を保存」を押します。学生の入力中の値は同じ項目に残ります。 |
| 例語の誤記を直す | 同じ行を編集します。別の測定として扱うときは新しい行にしてください。 |
| 学生画面を確認する | 「学生画面を確認」で別タブを開きます。ホスト権限のあるブラウザーでは戻るリンクも表示されます。この画面からの送信も実データになります。 |
| タブを閉じた | トップの「最近の授業」→「ホスト画面を開く」で戻ります。 |
| PC と iPad で開く | 画面共有を止め、「セッション管理」のホストURLを自分の別端末で開きます。そちらの履歴にも登録されます。 |
| 提出を締め切る | 「セッション管理」→「授業を終了」を選びます。履歴の「結果を見る」で閲覧・出力でき、受付は自動で再開しません。 |
| 同じ授業で再度提出を受ける | 「セッション管理」→「送信受付を再開」を選びます。参加者URLは変わりません。 |
| 端末の履歴だけを消す | 履歴行のごみ箱「履歴から削除」を選びます。授業や提出済みデータは残ります。 |

### 一人ずつ母音の位置を見比べる

1. グラフ上の「話者を選ぶ」で「ID 1」を選びます。「参加者」から一覧の行を選んでも同じ表示になります。「値を見る」では測定値だけを開けます。
2. その人が提出した各項目の点が、元の色と形のまま大きくなり、白と濃紺の二重の縁が付きます。ほかの人の点は薄くなります。平均と楕円は引き続き表示対象の集団から計算します。
3. 「次」「前」でIDの番号順に切り替えます。「全員に戻る」で強調を解除します。授業を投影中はグラフ上の操作だけで進めると、一覧の性別や入力状況を映さずに済みます。

選択は操作中の教師タブだけに反映されます。表示対象と軸の範囲に入る測定点がある人だけを選べます。個人点を非表示にしていても、選んだ人の点は一時的に表示します。同じIDが複数あるときは提出元ごとに分けて表示します。括弧内の番号は区別用です。必要に応じて「値を見る」で本人の測定値と照合してください。

PNG・SVGには現在の強調が反映されます。選んだ人のIDは図に自動で入れません。CSV・Excelには引き続き全提出データが入ります。

### ホストURLの取り扱い

- ホストURLを知っている人は教師として操作できます。学生に配布するものは「学生を招待」にまとめています。
- 「ホストURLを再発行」は以前のURLと再開用キーの両方を無効にします。ほかの端末では新しいURLで開き直してください。再開用キーは、履歴とURLを両方失ったときに授業コードと一緒に使います。
- このブラウザーのサイトデータにホスト権限を含む履歴を保存します。自動削除はしません。サイトデータの消去・プライベートブラウズの終了などで失われるため、必要な授業では別途ホストURLを安全に保管してください。共用端末は使用後に履歴を削除してください。
- 履歴を削除しても、すでに開いているタブやコピー済みのURLの権限は失われません。誤って共有した場合は再発行してください。

## 学生の操作

参加者URLを開き、授業内IDと測定値を入力して送信します。F1 は 100～2500 Hz、F2 は 200～6000 Hz です。入力済みの組だけでも送信でき、同じブラウザーで再送すると該当項目を更新します。空欄で送信済みの値を消すことはできません。未送信の下書きはそのタブ内で保持します。

「全体」では自分の値に★が付きます。「男性」「女性」「男性＋女性比較」では個々の点を描かず、項目ごとに平均、人数、95%分布楕円を比較します。楕円には各群・各項目で5人以上と正則な標本共分散行列が必要です。「回答しない」は全体に含まれます。

性別は任意です。参加者IDの対応表は教師だけが読めます。v1.2.0 と同様、測定値と性別は匿名認証したクラス参加者が取得でき、ブラウザー内で集計されます。少人数の群から個人が推測できる場合があります。氏名や学籍番号を入力させないでください。

## 詳細分析・書き出し

- 教師の男女別フィルター、個人点、平均、強調ID、95%分布・信頼楕円、楕円式、参照矢印、多角形比較、凡例、色・マーカー、軸・グリッド・ラベルを利用できます。表示設定を保存すると授業に反映されます。
- [参照CSVの例](reference-template.csv) の列は `language,vowel,f1,f2` です。言語は省略可能です。同音素の各語に共通の値を重ねられます。特定の語だけに重ねる場合は `example` 列か `itemId` 列を追加します。参照CSVは読み込んだ端末で使用します。
- 図は PNG・SVG、記録は CSV・Excel で保存できます。書き出しには、表示から外した項目の提出済み記録も含まれます。

## English quick start

Choose **Create a new class**, enter a class name and add a row for each phoneme and word. Repeated phonemes can have different words and measurements. Choose **Start class**, then **Invite students**. Share only the participant URL, QR code or class code. Students enter an ID, optionally select their sex, and submit their F1 and F2 values in Hz.

For individual feedback, use **Choose speaker** above the chart or select a row under **Participants**. Double outlines mark that speaker’s measurements. **Next** and **Prev** also work in full screen. **Show everyone** clears the selection. The means and ellipses still describe the displayed group. Selection stays in the current host tab and is included in chart images without adding the ID.

Use **Recent classes** to return to the host view. Keep the host URL and recovery key private. Replacing the host URL revokes both old credentials. Ending a class stops submissions. **View results** opens the saved class without reopening submissions. Use **Analysis & export** for charts and data.

## 保守・データ互換性

- 静的 HTML と JavaScript を GitHub Pages で配信し、Firebase Anonymous Authentication と Realtime Database を使用します。同期には通信と [外部ライブラリ](THIRD_PARTY_NOTICES.md) が必要です。
- 新規設置では匿名認証を有効化し、`firebase-database.rules.json` を適用して `firebase-config.example.js` を基に公開用の構成を設定します。既存公開環境は同じルールで動きます。Pages の更新で Firebase ルールは変更されません。
- ホストURLの秘密部分はフラグメントに入れ、起動時に履歴の現在のURLから除去します。ホスト用の認証はページ限定で、学生用の永続的な匿名認証と分離しています。既存ルールが照合する `private/recoveryKey` にはホスト用の値を格納し、操作ごとに `claims` を検証・消費します。教師限定の操作後に所有権を未使用IDへ戻します。再発行時はホスト用の値、非常用キー、世代をまとめて更新し、保留中の申請を破棄します。
- `settings.measurementItems` に `itemId, language, phoneme, exampleWord, order, modelF1, modelF2, color, marker` を保持します。未指定のモデル値は読み込み時に null として扱います。旧 `selectedVowels` のキーはそのまま安定した項目IDとして使い、過去の回答を一括で書き換えません。
- 旧授業は従来の教師用リンクを元のブラウザーで開くか、授業コードと旧再開用キーで復旧できます。v1.3.0 で初めて開いた授業から履歴に登録されます。旧版で開いたままのタブは再読み込みしてください。
- ソースは `index.html`、`classroom.js`、`items.js`、`analysis.js`、`firebase-backend.js`、`i18n.js` と CSS です。main の更新時に GitHub Actions で配信対象を検査し、gh-pages に公開します。

Copyright 2026 Tetsuya Esaki / esaKITs — Enhanced Smart AI Kits. Apache License 2.0.
