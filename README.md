# Banner Generator - Figma Plugin

CSVファイルから広告バナーを一括生成する Figma プラグイン。

Claude Code のサブエージェントと組み合わせることで、大量の広告バリエーションを短時間で作成できます。

## 仕組み

1. Figma 上でテンプレートとなるフレームを選択
2. プラグインに CSV をアップロード
3. テンプレートを複製し、テキストノードを自動差し替え

テキストの判定は**フォントサイズ**で行います：
- 最大フォントサイズ → `headline`（見出し）
- 2番目に大きいフォントサイズ → `description`（説明文）
- それ以外 → CSV のカラム名とノード名で照合

## セットアップ

### Figma プラグインの登録

1. このリポジトリをクローン
2. Figma → Plugins → Development → **Import plugin from manifest**
3. `manifest.json` を選択

### サブエージェントの配置（任意）

`~/.claude/agents/` に以下の2ファイルを配置すると、Claude Code から `@headline-writer` / `@description-writer` で呼び出せます。

**headline-writer.md** — 30文字以内の見出しを20パターン生成
**description-writer.md** — 90文字以内の説明文を20パターン生成

## CSV フォーマット

```csv
headline,description
今だけ半額！見逃せないチャンス,プロが選ぶ品質をあなたにも。初回限定30%OFFで今すぐお試しください。
たった3分で人生が変わる理由,累計10万人が実感した効果。まずは無料サンプルからどうぞ。
```

- `headline` と `description` は必須カラム
- 追加カラムはノード名と一致するテキストを差し替え

## 使い方

1. サブエージェントで CSV を生成（または手動で作成）
2. Figma でバナーテンプレートのフレームを選択
3. プラグインを起動 → CSV をドラッグ&ドロップ
4. 列数を指定して「バナーを生成」をクリック

生成されたバナーはテンプレートの下にグリッド状に配置されます。
