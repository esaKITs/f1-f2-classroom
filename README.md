# F1–F2 Classroom v1.4.1

[公開ページを開く](https://esakits.github.io/f1-f2-classroom/) · [デモを試す](https://esakits.github.io/f1-f2-classroom/?demo=1) · [変更履歴](CHANGELOG.md) · [検証記録](TEST_REPORT.md)

学生が Praat などで測った F1・F2 を Hz で入力し、母音空間に重ねて比較する授業用ツールです。ヘッダーの「EN」「日本語」で言語を切り替えられます。

## 授業を作る前に試す

トップの「デモを試す」で、架空の108人が6語を測定したグラフが開きます。最初は1番の人の6点に二重の縁が付きます。IDを選ぶか、「次」で別の人に切り替えてください。「男女比較」では、●が男性平均、▲が女性平均、★が男性モデル、☆が女性モデルです。数値は操作説明用に生成したもので、発音の正誤や標準値を示すものではありません。実際の授業や履歴は作成しません。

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

上の表のモデル値は入力例です。モデル値がない場合は空欄のまま授業を開始できます。

## 男性用と女性用のモデル値を入れる

1. 授業作成時、またはホスト画面の「測定項目」で、語を追加します。
2. 「モデル値の入力先」で「男性」を選び、各語の F1・F2 を Hz で入れます。「女性」に切り替え、同じ欄に女性用の値を入れます。切り替える前の入力は残ります。ボタンの数字は入力済みの項目数です。
3. 必要に応じて「共通」にも入力し、「授業を開始」または「変更を保存」を押します。各組は両方入力するか、両方空欄にします。片方の性別だけの設定もできます。
4. グラフの「表示対象」を「男女比較」にすると、★ 男性モデルと ☆ 女性モデルを、● 男性平均と ▲ 女性平均に重ねて確認できます。同じ語の男女のモデル値が一致すると、同じ位置に星を重ねます。

| グラフの表示 | 各項目に表示するモデル |
| --- | --- |
| 全体 | 共通があれば共通。なければ入力された男女別のモデル |
| 男性・女性 | 選んだグループのモデル。反対のグループの値は使いません |
| 男女比較 | 入力された男性モデルと女性モデル |

共通だけを設定した項目は、従来どおりどの表示でも共通の値を使います。共通だけの授業では従来の★を使用し、男女別モデルのある授業では共通モデルを✦で区別します。モデルは教師が用意する比較用の値で、クラス平均・人数・分布には加えません。

教師の「モデル値」は手元のグラフと画像の表示を切り替えます。「授業設定」の「学生のグラフにもモデル値を表示する」で学生画面への表示を切り替えます。学生が選んだグラフの表示に連動し、学生本人の性別の回答には依存しません。モデル値は授業設定の一部として同期されるため、グラフの非表示は値の秘匿を保証しません。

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
3. 「次」「前」でIDの番号順に切り替えます。「強調を解除」で全員の表示に戻ります。授業を投影中はグラフ上の操作だけで進めると、一覧の性別や入力状況を映さずに済みます。

選択は操作中の教師タブだけに反映されます。表示対象と軸の範囲に入る測定点がある人だけを選べます。個人点を非表示にしていても、選んだ人の点は一時的に表示します。同じIDが複数あるときは提出元ごとに分けて表示します。括弧内の番号は区別用です。必要に応じて「値を見る」で本人の測定値と照合してください。

PNG・SVGには現在の強調が反映されます。選んだ人のIDは図に自動で入れません。CSV・Excelには引き続き全提出データが入ります。

「表示対象」で「男女比較」を選ぶと、男性平均を●、女性平均を▲、95%分布楕円を実線と破線で表示します。強調した話者の点も同時に確認できます。楕円の種類を変えるときは「全体」「男性」「女性」を使ってください。

### 音声も提出してもらう場合

1. 教師が「授業設定」で「音声の提出を受け付ける」にチェックを入れ、「変更を保存」を押します。初期状態はオフです。声やファイル内のメタデータから本人が分かることがあります。授業前に目的・利用者・削除時期を学生に伝えてください。
2. 許可中だけ学生画面に「音声を添付（任意）」が現れます。録音済みの音声を選び、試聴できます。「添付を外す」で送信前に取り消せます。測定値だけでも送信できます。自動録音・採点は行いません。
3. 複数の語は1ファイルにまとめます。1人につき1件、WAV・M4A・MP3、上限2 MB（2,097,152バイト）です。「クラスに送信／更新」で測定値と一緒に提出します。同じブラウザーから新しい音声を送ると置き換わります。数値だけの再送では音声は残ります。複数人で同じブラウザーを使い回さないでください。
4. 教師は「参加者」→ 該当する人の「音声」で再生・保存・削除できます。ダウンロードした音声を Praat などで開けます。元のファイル名は送信しません。端末やコーデックによってはブラウザーで再生できない場合があります。
5. 受付をオフにすると未送信の添付は外れます。授業終了で音声受付も止まり、再開しても自動ではオンになりません。提出済みの音声は教師が削除するか学生が差し替えるまで残ります。履歴の削除では消えません。「セッション管理」→「音声をすべて削除」で受付を止めて一括削除できます。測定値は残ります。ダウンロード済みのコピーは別に管理してください。

音声は他の学生の画面、グラフ、CSV、Excelに含めません。ホストURLを持つ人は録音にもアクセスできます。教師画面や音声を共有する際の範囲に注意してください。

### ホストURLの取り扱い

- ホストURLを知っている人は教師として操作できます。学生に配布するものは「学生を招待」にまとめています。
- 「ホストURLを再発行」は以前のURLと再開用キーの両方を無効にします。ほかの端末では新しいURLで開き直してください。再開用キーは、履歴とURLを両方失ったときに授業コードと一緒に使います。
- このブラウザーのサイトデータにホスト権限を含む履歴を保存します。自動削除はしません。サイトデータの消去・プライベートブラウズの終了などで失われるため、必要な授業では別途ホストURLを安全に保管してください。共用端末は使用後に履歴を削除してください。
- 履歴を削除しても、すでに開いているタブやコピー済みのURLの権限は失われません。誤って共有した場合は再発行してください。

## 学生の操作

参加者URLを開き、授業内IDと測定値を入力して送信します。F1 は 100～2500 Hz、F2 は 200～6000 Hz です。入力済みの組だけでも送信でき、同じブラウザーで再送すると該当項目を更新します。空欄で送信済みの値を消すことはできません。未送信の下書きはそのタブ内で保持します。

「全体」では自分の測定値に二重の縁が付きます。星印は教師が設定したモデル値です。「男性」「女性」「男性＋女性比較」では個々の点を描かず、項目ごとに平均、人数、95%分布楕円を比較します。楕円には各群・各項目で5人以上と正則な標本共分散行列が必要です。「回答しない」は全体に含まれます。

性別は任意です。参加者IDの対応表は教師だけが読めます。v1.2.0 と同様、測定値と性別は匿名認証したクラス参加者が取得でき、ブラウザー内で集計されます。少人数の群から個人が推測できる場合があります。氏名や学籍番号を入力させないでください。

## 詳細分析・書き出し

- 教師の男女別フィルター、個人点、平均、強調ID、95%分布・信頼楕円、楕円式、参照矢印、多角形比較、凡例、色・マーカー、軸・グリッド・ラベルを利用できます。表示設定を保存すると授業に反映されます。
- [参照CSVの例](reference-template.csv) の列は `language,vowel,f1,f2` です。言語は省略可能です。同音素の各語に共通の値を重ねられます。特定の語だけに重ねる場合は `example` 列か `itemId` 列を追加します。参照CSVは読み込んだ端末で使用します。
- 図は PNG・SVG、記録は CSV・Excel で保存できます。書き出しには、表示から外した項目の提出済み記録も含まれます。

## English quick start

Choose **Create a new class**, enter a class name and add a row for each phoneme and word. Repeated phonemes can have different words and measurements. Choose **Start class**, then **Invite students**. Share only the participant URL, QR code or class code. Students enter an ID, optionally select their sex, and submit their F1 and F2 values in Hz.

For individual feedback, use **Choose speaker** above the chart or select a row under **Participants**. Double outlines mark that speaker’s measurements. **Next** and **Prev** also work in full screen. **Clear focus** clears the selection. The means and ellipses still describe the displayed group. Selection stays in the current host tab and is included in chart images without adding the ID.

[Try the demo](https://esakits.github.io/f1-f2-classroom/?demo=1) with 108 simulated speakers. In Compare, ● and ▲ are the male and female means. ★ and ☆ mark the male and female example models.

In the measurement item editor, choose **Male** and enter F1 and F2 in Hz, then choose **Female** and enter the second pair in the same fields. You can also enter a **Common** pair. Complete both fields in a pair or leave both blank. Save once after entering all groups. Counts on the buttons show completed pairs. Models never affect participant counts, means or ellipses.

**All** prefers the common pair for each item and otherwise shows the available group models. **Male** and **Female** use the matching model. **Compare** shows both if entered. Common-only items keep their model across all views. In a class with separate models, ✦ marks a common model. The student chart follows the selected view independently of the student's sex. **Class settings** controls whether students see the models on the chart. The values remain part of the synced class settings.

Audio is off by default. In **Class settings**, enable **Allow optional audio submissions** and save. Students can attach one WAV, M4A or MP3 file up to 2 MB, preview it or remove it before sending. Submitting numbers alone preserves any previous audio. A new recording from the same browser replaces the old one. Use **Participants → Audio** to play, download or delete a recording. Closing a class turns off audio. Reopening does not enable it. Recordings remain until replaced or deleted. **Delete all audio** in session management stops audio submissions and removes recordings while keeping the measurements.

Use **Recent classes** to return to the host view. Keep the host URL and recovery key private. Replacing the host URL revokes both old credentials. Ending a class stops submissions. **View results** opens the saved class without reopening submissions. Use **Analysis & export** for charts and data.

## 保守・データ互換性

- 静的 HTML と JavaScript を GitHub Pages で配信し、Firebase Anonymous Authentication と Realtime Database を使用します。同期には通信と [外部ライブラリ](THIRD_PARTY_NOTICES.md) が必要です。
- 新規設置では匿名認証を有効化し、`firebase-database.rules.json` を適用して `firebase-config.example.js` を基に公開用の構成を設定します。既存公開環境は同じルールで動きます。Pages の更新で Firebase ルールは変更されません。
- ホストURLの秘密部分はフラグメントに入れ、起動時に履歴の現在のURLから除去します。ホスト用の認証はページ限定で、学生用の永続的な匿名認証と分離しています。既存ルールが照合する `private/recoveryKey` にはホスト用の値を格納し、操作ごとに `claims` を検証・消費します。教師限定の操作後に所有権を未使用IDへ戻します。再発行時はホスト用の値、非常用キー、世代をまとめて更新し、保留中の申請を破棄します。
- `settings.measurementItems` に `itemId, language, phoneme, exampleWord, order, modelF1, modelF2, maleModelF1, maleModelF2, femaleModelF1, femaleModelF2, color, marker` を保持します。未指定のモデル値は読み込み時に null として扱います。旧 `selectedVowels` のキーはそのまま安定した項目IDとして使い、過去の回答を一括で書き換えません。
- 旧授業は従来の教師用リンクを元のブラウザーで開くか、授業コードと旧再開用キーで復旧できます。v1.3.0 で初めて開いた授業から履歴に登録されます。旧版で開いたままのタブは再読み込みしてください。
- 音声受付を初めて有効にしたときに、既存の権限ルールを使う専用の保存先を作ります。授業の公開メタデータには受付中の保存先IDが含まれます。読み出し権限は授業の非公開領域で管理し、ホストURL再発行時に一緒に更新します。音声は専用の非公開領域に置き、教師が個別に開いたときに取得します。測定値と音声は一度の更新で書き込み、受付の変更と授業終了も両方に反映します。形式と容量のチェックはクライアント側です。Base64 で保存するため音声本体の約1.33倍の容量が必要です。定期的に不要な音声を削除し、利用量を確認してください。
- ソースは `index.html`、`classroom.js`、`items.js`、`analysis.js`、`firebase-backend.js`、`i18n.js` と CSS です。main の更新時に GitHub Actions で配信対象を検査し、gh-pages に公開します。

Copyright 2026 Tetsuya Esaki / esaKITs — Enhanced Smart AI Kits. Apache License 2.0.
