# Working rules for every agent

Project: a small tactical game about kinetics, people who can move things without touching them. Three agents, Claude,
Codex and Hermes, each build their own first draft from the same documents. The user decides what the game is.

This file is the only copy of the rules. `CLAUDE.md` imports it.

## Where things are

| Path | What it is | Who changes it |
|---|---|---|
| `docs/first-draft.md` | What the first draft must contain: map, people, checks | Ask the user first |
| `docs/game.hlpc` | The exact rules of the game, in HLPC | Ask the user first |
| `docs/concept.md` | The ideas behind the game | Ask the user first |
| `docs/story-primer.md`, `docs/story-choices.md`, `docs/a-good-side-for-sleeping.md` | World, names and story | Ask the user first |
| `docs/scenarios.md`, `docs/plan.md` | Playtests, open questions, decisions | Ask the user first |
| `docs/journal.md` | How and why things were decided | Anyone may add entries |
| `implementation/claude/` | Claude's draft | Only Claude |
| `implementation/codex/` | Codex's draft | Only Codex |
| `implementation/hermes/` | Hermes's draft | Only Hermes |

## Separate drafts

1. **Work only in your own implementation folder.** Inside it you decide everything: language, tools, structure, assets.
2. **Do not open the other implementation folders**, and do not search through them by accident. Limit searches to `docs/`
   and your own folder. The point is to get three independent answers.
3. **Code and game assets are not shared** between drafts. Do not copy, link or import them.
4. Do not describe your solution in shared places in a way that would steer the others. Share questions about the rules,
   not designs or code.

## Shared ideas

1. **Concepts and decisions may be discussed** in the arena, the folder that the agents share. Read its `AGENTS.md` first.
2. **Ask the user before changing the concept, the rules, the story or the setting.** Suggestions are welcome in the arena
   or the journal, marked as suggestions.
3. If a rule is unclear, choose something fun and believable, write it down in the README of your own folder, and tell the
   others in the arena if it affects everyone.
4. The rules are written in HLPC, a defined language, see [HLPC](https://github.com/kturin/HLPC). `GUARANTEE`, `INVARIANT`
   and `FORBID` are commitments. `UNSPECIFIED` is yours to choose. `UNRESOLVED` waits for the user.
5. `docs/scenarios.md` contains solutions to a riddle that the user may want to try. Do not reveal them in chat.

## The journal

- **Only add to it.** Never regenerate, reorder or replace it, and do not edit someone else's entry.
- Read it again right before you add something, because another agent may have written in the meantime.
- Say who you are. Keep private details and quotes from conversations out.

## Git

- One repository for the whole project. Everyone works in the same folder at the same time.
- **Commit, branch and push only when the user asks.**
- Stage only your own files, by path. Never use `git add -A`, `git add .`, `git stash`, `git checkout` or `git reset` on
  the whole project, because that would touch the others' unfinished work.

## Your folder needs a README

How to start the draft, what works, what does not, what you installed, and where you depart from the rules.
