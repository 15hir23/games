# Train to Totpur: The Alphabet Express

A fun, colorful educational game where kids learn the alphabet by helping a train complete its letter sequence!

## 🚂 Game Description

A toy train with 1 engine and 3 carriages displays an alphabet sequence with one missing letter. Players press the correct letter key on their keyboard to complete the sequence. When correct, the train moves forward with a steam animation and a new round begins!

## 🎮 How to Play

1. Look at the train carriages showing the alphabet sequence (e.g., A _ C D)
2. Find the missing letter
3. Press the corresponding letter key (A-Z) on your keyboard
4. If correct: The letter appears, train moves, and steam puffs out!
5. If wrong: The carriage shakes - try again!

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to the URL shown in the terminal (usually `http://localhost:5173`)

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` folder.

## 🛠️ Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Plain CSS** - Styling and animations

## 📁 Project Structure

```
train/
├── public/
│   └── assets/          # SVG images (train, boxes)
├── src/
│   ├── assets/          # Additional assets (if needed)
│   ├── App.jsx          # Main app component
│   ├── main.jsx         # React entry point
│   ├── Train.jsx        # Train component (engine + carriages)
│   ├── Carriage.jsx     # Individual carriage component
│   ├── gameLogic.js     # Game logic and state management
│   ├── App.css          # App styles
│   ├── Train.css        # Train and steam animations
│   ├── Carriage.css     # Carriage styles and shake animation
│   └── index.css        # Base styles
├── index.html           # HTML template
├── package.json         # Dependencies
├── vite.config.js       # Vite configuration
└── README.md           # This file
```

## 🎨 Features

- ✅ Kid-friendly colorful UI
- ✅ Smooth animations (train movement, steam puffs, shake effects)
- ✅ Keyboard input (A-Z only, uppercase)
- ✅ Random alphabet sequences
- ✅ Automatic new rounds after correct answers
- ✅ Responsive design

## 🎯 Game Logic

- Generates random 3-letter sequences from the alphabet
- Randomly selects one letter to hide
- Validates keyboard input
- Manages game state and animations

Enjoy the game! 🚂✨

