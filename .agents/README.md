# エージェント／スキル ディレクトリ

AIエージェント（OpenCode等）がこのリポジトリで使う、スキルとエージェント定義の置き場所です。

## 構成

```text
.agents/
  README.md                  ← 本ファイル（構成と追加手順）
  skills/
    gitmoji/
      SKILL.md               ← スキル本体（frontmatter: name / description / license）
      references/
        gitmoji-reference.md ← 参照資料（スキルからリンクされる）
      LICENSE
.opencode/
  agents/
    ui-a11y-auditor.md       ← UI/UX・アクセシビリティ監査（読み取り専用）
    security-auditor.md      ← セキュリティ監査（読み取り専用）
    code-quality-auditor.md  ← コード品質・アーキテクチャ監査（読み取り専用）
    performance-auditor.md   ← パフォーマンス監査（読み取り専用）
    bug-hunter.md            ← テスト／潜在バグ監査（読み取り専用）
    implementer.md           ← 実装担当（編集可、コミット前に検証）
```

- **スキル（`.agents/skills/`）**: ツール横断の共通形式（各スキルは `SKILL.md` + 任意の `references/`）。OpenCodeは `.agents/skills/` を自動検出します。他ツール向けには必要に応じて配置先を変えてください（例: Claude Codeは `.claude/skills/`）。
- **エージェント定義（`.opencode/agents/`）**: OpenCode形式。`description`（必須）・`mode`・`permission` をfrontmatterに書きます。監査担当は `edit: deny` で読み取り専用に制限しています。

## スキルの追加手順

1. `.agents/skills/<スキル名>/SKILL.md` を作成する

```markdown
---
name: my-skill
description: '何をするスキルか。いつ使うべきか（トリガーとなる言い回しを含める）'
license: MIT
---
# 見出し

手順と判断基準を書く。gitコマンドの実行可否など、境界条件も明記する。
```

2. 参照資料があれば `references/` に置き、`SKILL.md` から相対リンクする
3. ライセンスは各スキル直下の `LICENSE` に置く
4. 本ファイルの「構成」と運用文書 `docs/repository-operations.md` の「エージェント／スキル」を更新する

## エージェント定義の追加手順

1. `.opencode/agents/<名前>.md` を作成する（ファイル名がエージェント名になります）

```markdown
---
description: 担当範囲を1行で（この説明で自動振り分けの判断材料になります）
mode: subagent
permission:
  edit: deny
  bash:
    "*": ask
---

ここに担当範囲・制約・報告形式を書く。
```

2. 権限は最小限にする（監査系は `edit: deny`、実装系でも `bash` は原則 `ask`）
3. 本ファイルの「構成」と運用文書を更新する

## 注意事項

- シークレット、トークン、個人情報、内部資料の内容をスキル／エージェント定義に書かない
- プロンプトは簡潔に保ち、リポジトリの最新状態（技術スタック・手順）は運用文書への参照で済ませ、本文に重複コピーしない
- スキルの `SKILL.md` は「いつ使うか（description）」と「境界条件」を最優先で書く。曖昧なスキルは誤発動の原因になります
