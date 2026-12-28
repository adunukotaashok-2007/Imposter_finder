🕵️ IMPOSTER ARENA

«TRUST NOBODY. FIND THE IMPOSTER!»

A free, no-login, no-API party game for phones, tablets and desktops.

Naruto × Cricket × Tollywood. Pass one phone around, hide the secret person, and sniff out the imposter.

- No login or registration.
- No paid API or backend.
- Pure HTML, CSS and vanilla JavaScript.
- Scores, leaderboard, settings and history saved in LocalStorage.
- Works on GitHub Pages.

Project Files

File| Purpose
index.html| Page structure
style.css| Theme, animations and responsive layout
script.js| Game engine, UI, voting and scoring
data.js| Names database and game modes
README.md| Project guide

How to Play

1. Add 3–15 unique player names.
2. Select a game mode, category and difficulty.
3. The game selects a secret person.
4. Pass the phone to each player for private role reveal.
5. Each player gives one clue without saying the secret name.
6. Discuss and identify the imposter.
7. Everyone votes privately.
8. Reveal the verdict and winner.
9. View scores and leaderboard.

Winning Rules

Situation| Winner
Every imposter is voted out and fails the final guess| Normal team
Imposter guesses the secret person correctly| Imposters
Imposters equal or outnumber the crew| Imposters

Game Modes

- Classic
- Double Imposter
- Triple Imposter
- Random Category
- Naruto Only
- Cricket Only
- Tollywood Only
- Expert Mode
- Custom Mode
- Reverse Imposter

Difficulty Levels

- Easy
- Medium
- Hard
- Expert

Categories

1. Naruto characters
2. Cricket players
3. Tollywood actors, actresses and directors

Adding More Names

Edit "data.js" and add names to the appropriate difficulty tier.

Example:

naruto: {
  id: 'naruto',
  name: 'Naruto',
  icon: '🍥',
  tagline: 'Ninja World',
  hint: 'A shinobi from the Elemental Nations',
  tiers: {
    easy: [
      "Naruto Uzumaki",
      "Sasuke Uchiha"
    ],
    medium: [],
    hard: [],
    expert: []
  }
}

Run Locally

Open "index.html" in a browser.

Alternatively:

npx serve .

Or:

python3 -m http.server 8080

Deploy to GitHub Pages

1. Create a GitHub repository named "imposter-arena".
2. Upload these files to the repository root:
   - "index.html"
   - "style.css"
   - "script.js"
   - "data.js"
   - "README.md"
3. Open repository Settings.
4. Select Pages.
5. Choose Deploy from a branch.
6. Select "main" and "/ (root)".
7. Click Save.

Your website address will be:

https://YOUR-USERNAME.github.io/imposter-arena/

LocalStorage

The game saves:

- Player settings
- Leaderboard
- Global statistics
- Previous game history
- Recently used secret names

Testing

The project includes tests for:

- 3–15 players
- Multiple imposters
- All three categories
- Voting and revoting
- Winner detection
- Restart and rematch
- Private role reveals
- LocalStorage persistence

Enjoy the Arena!

Trust nobody! 🕵️🍥🏏🎬
