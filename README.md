# The Pear Tree Company

*A tactical game experiment. The name is a working name.*

A small turn-based tactical game on an isometric grid, set in a world like 15th-16th century Europe. A few people can
move things without touching them. The battlefield is full of things waiting to fall, burn or go off.

The project is an experiment in Intent Description Driven Development: describe what is meant, and refine it into software step by step,
with the help of AI agents. The goal is a good game. One person decides what it is. Claude writes and tests it, and Codex makes pictures
and snippets of story.

```bash
cd implementation && npm start
```

Then open http://localhost:5317. Node 22.18 or newer is enough, and nothing has to be installed.

| Start here | |
|---|---|
| [docs/concept.md](docs/concept.md) | The ideas |
| [docs/intent/game.hlpc](docs/intent/game.hlpc) | The exact rules, first module. The others are beside it in [docs/intent/](docs/intent/) |
| [docs/paper-scenarios.md](docs/paper-scenarios.md) | Scenarios played on paper. Contains spoilers for a riddle |
| [docs/story/primer.md](docs/story/primer.md) | The world and its people, as generated placeholders. [What counts](docs/story/README.md) is explained there. The [short story](docs/story/a-good-side-for-sleeping.md) and the [writer's notes](docs/story/writers-notes.md) are beside it |
| [docs/story/people-of-the-vey.md](docs/story/people-of-the-vey.md) | The people you meet, and what they do not tell you. Contains spoilers |
| [docs/tanners-yard-brief.md](docs/tanners-yard-brief.md) | The brief for the first map, Tanner's Yard |
| [docs/plan.md](docs/plan.md) | Open questions, technology, stages |
| [docs/journal.md](docs/journal.md) | How it got here, and why |

The rules are written in [HLPC](https://github.com/kturin/HLPC), a language for expressing what software is meant to do, because it lets us be exact where the
game needs it, such as in what a push does, and leave the rest open for people and AI agents to fill in.

The game is in [implementation/](implementation/). Rules for agents are in [AGENTS.md](AGENTS.md).

## Licences

Copyright (c) 2026 kturin

| What | Licence |
|---|---|
| **Software:** all program code in `implementation/`, with its page, style sheet, settings, tools and tests | [MIT](LICENSE) |
| **Art, setting, story and rules:** the pictures in `implementation/assets/`, everything in `docs/`, and the other text files that explain the project | [CC BY 4.0](LICENSE-CC-BY-4.0.txt) |
| **Words that players read,** although they stand in program files: mission texts, names, descriptions and dialogue, mostly in `src/maps/`, `src/talk/lines.ts` and `src/view/` | [CC BY 4.0](LICENSE-CC-BY-4.0.txt) |
| **Music** in `implementation/assets/music/`. Composed and played by kturin, arranged and performed with Suno | **All rights reserved.** It comes with the game, but neither licence covers it |

To give credit under CC BY 4.0, name "kturin", link to this project and to the [licence](https://creativecommons.org/licenses/by/4.0/), and say what you changed.

Much of the software, the pictures and the texts was made with AI models, under the direction of the author. Where the law gives no copyright to such parts, these licences do not claim any.
