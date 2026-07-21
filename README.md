# 22 Days Pullups

> Double your pullups in 22 days

A **Progressive Web App (PWA)** to track your 22-day pull-up progression program. Daily workouts are automatically calculated from your Day 1 max, with progress tracking to keep you on target.

> **Note**: This app is inspired by the pull-up progression principles popularized by [Athlean-X](https://athleanx.com/). It is an **unofficial, independent implementation** and is not affiliated with or endorsed by Athlean-X.

## 📜 License

This project is **open-source** and **non-commercial**, licensed under the **[MIT License](LICENSE)**.

## 🤝 Code of Conduct

We expect all contributors and participants to follow our **[Code of Conduct](CODE_OF_CONDUCT.md)**. Please read it to understand our community standards.

## 🏋️ Program Overview

### Calendar
- **DAYS 1-4**: BLOCK ONE
- **DAYS 5-8**: BLOCK TWO
- **DAYS 9-12**: BLOCK THREE
- **DAYS 13-16**: BLOCK FOUR
- **DAYS 17-20**: BLOCK FIVE
- **DAY 21**: FINAL TEST 1
- **DAY 22**: FINAL TEST 2

### Block One (Days 1-4)
- **DAY 1: TESTING DAY**
  1. Max pullups to failure
  2. Rest 2 minutes
  3. Pullup AMRAP in 5 minutes
  - *Day 1 total = Max pullups + 5-minute AMRAP (needed for Day 21)*
  - *Max pullups (needed for Day 22)*

- **DAY 2: NON-TESTING DAY**
  1. Chinups: 2x max from most recent testing day, rest/pause (not to failure)
  2. Rest 2 minutes
  3. Pullups: Max from most recent testing day + 40%, rest/pause (not to failure)

- **DAY 3: NON-TESTING DAY**
  1. Commando pullups: 2x max from most recent testing day, rest/pause (not to failure)
  2. Rest 2 minutes
  3. Pullups: Max from most recent testing day + 50%, rest/pause (not to failure)

- **DAY 4: NON-TESTING DAY**
  1. Scap pull hangs: Hang for as long as you can (note the time)
  2. Rest 2 minutes
  3. Pullups: Max from most recent testing day + 60%, rest/pause (not to failure)

### Blocks Two to Five (Days 5-20)
**NON-TESTING DAYS STRUCTURE**
1. Pullup accessory: 2x max from most recent testing day, rest/pause (not to failure)
2. Rest 2 minutes
3. Pullups: Max from most recent testing day + 40/50/60%, rest/pause (not to failure)

### Final Tests (Days 21-22)
- **DAY 21: TIMED CHALLENGE**
  - 5-minute pullup AMRAP
  - Goal: Perform your *Day 1 total* within 5 minutes

- **DAY 22: MAX PULLUP CHALLENGE**
  - New max pullups in 1 set
  - Goal: Reach at least **1.5x to 2x** your Day 1 max

## 🚀 Installation

### Web App
1. Visit [https://dlichota.github.io/22-days-pullups-app/](https://dlichota.github.io/22-days-pullups-app/)
2. Tap **"Install app"** (or use your browser's "Add to Home Screen" option).

### Local Development
1. Clone the repository:
   ```bash
   git clone https://github.com/dlichota/22-days-pullups-app.git
   cd 22-days-pullups-app
   ```
2. Open `index.html` in your browser, or use a local server:
   ```bash
   python3 -m http.server 8000
   ```
3. Visit `http://localhost:8000` in your browser.

## 📦 Project Structure
- `index.html`: Main HTML file
- `app.js`: Application logic and workout calculations
- `style.css`: Styling and responsive design
- `sw.js`: Service worker for PWA offline functionality
- `manifest.json`: PWA manifest for installability
- `LICENSE`: MIT License
- `CODE_OF_CONDUCT.md`: Community guidelines

## 🤝 Contributing

Contributions are welcome! Please read our **[Code of Conduct](CODE_OF_CONDUCT.md)** and open an issue or submit a pull request.

## 🙏 Acknowledgments
- Program design inspired by classic pull-up progression methods.
