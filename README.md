<div align="center">

<img src="docs/icon.png" width="150" alt="App icon: a kitten in a fuzzy blue shark hat">

# Smart Dashboard

One page for the whole day: calendar, goals, work, school, news, health and money.

<img src="docs/demo.gif" alt="The app icon opens the dashboard in its own window, followed by a tour with sample data in light and dark mode">

<sub>Everything shown here is made-up sample data.</sub>

</div>

It is a single HTML file with no framework, no dependencies and no build step.

## Try it

Clone the repository, then open the page with the sample data:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Go to <http://localhost:8000/?sample>. You can add events, tick off tasks and edit the budget. Changes last until you reload.

## Use it as a Mac app

The dashboard can sit on the desktop with its own icon. The app is a small bundle whose only job is to open the page in its own Chrome window, without tabs or an address bar:

```bash
open -na "Google Chrome" --args --app="http://localhost:8000/?sample"
```

Replace the address with the one where your own copy runs.

## What it does

| Page | What you get |
| --- | --- |
| **Home** | A short brief for today, and a day, week and month calendar. Events are colored by topic, and you can add, edit and delete them. |
| **Goals** | Daily goals you count with one tap, longer goals with a target date and next steps, a streak, and a year grid of every active day. |
| **Work** | Emails that need a reply, upcoming interviews, highlights from a LinkedIn feed, and applications per day. |
| **School** | Canvas assignments and your own tasks, week by week, with progress for each course. |
| **AI News** | Recent stories in four groups. A story appears only if its link was among the search results. |
| **Health** | Weight, sleep and water, a meal plan beside what was eaten, a workout plan, and Apple Watch activity. |
| **Finance** | A monthly budget by section, card due dates, subscriptions found from repeating charges, and spending over time. |

It also has light and dark modes, keyboard shortcuts for the calendar, and layouts for phones and desktops.

| Goals | Finance | Dark mode |
| --- | --- | --- |
| ![Goals page with a year grid](docs/goals.png) | ![Finance page with a monthly budget](docs/finance.png) | ![Home page in dark mode](docs/home-dark.png) |

## How it is built

- **The page:** plain HTML, CSS and JavaScript in [`index.html`](index.html). Charts are drawn with SVG and CSS.
- **Live data:** the page is made to run as a Claude artifact. There, it reads Google Calendar, Gmail, Google Drive, Google Sheets and linked bank accounts through the viewer's own connectors, and saves goals, logs and budgets in the artifact's database.
- **Written by Claude:** the daily brief and the news come from Claude. The page checks each answer, and takes links from the source data, not from the answer.
- **Apple Watch data:** [`shortcut/build.py`](shortcut/build.py) builds an iPhone shortcut that sends activity to a Google Sheet through a small script of your own.
- **Sample data:** [`sample.js`](sample.js) stands in for Claude and the connectors. It loads only when the address ends in `?sample`.

Without Claude or `?sample`, the page opens with empty sections. No personal data, keys or account details are in this repository.

## Tests

The tests need only Node.js:

```bash
for t in test/*.mjs shortcut/test.mjs; do node "$t"; done
```

They cover the calendar layout, the budget and subscription logic, the school week, the health plan, and the checks on Claude's answers.

## Credits

<sub>The icon artwork is not mine. The original picture shows the Xiaohongshu (小红书) account number 26278763159, and all rights belong to its artist.</sub>
