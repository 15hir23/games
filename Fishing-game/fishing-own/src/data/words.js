// Word data for the Alphabet Fishing game
// Each word has an emoji, the word, and the target letter (first letter)

export const WORDS = [
  { word: 'DOG', emoji: '🐶', targetLetter: 'D' },
  { word: 'CAT', emoji: '🐱', targetLetter: 'C' },
  { word: 'BALL', emoji: '⚽', targetLetter: 'B' },
  { word: 'APPLE', emoji: '🍎', targetLetter: 'A' },
  { word: 'FISH', emoji: '🐟', targetLetter: 'F' },
  { word: 'STAR', emoji: '⭐', targetLetter: 'S' },
  { word: 'TREE', emoji: '🌳', targetLetter: 'T' },
  { word: 'MOON', emoji: '🌙', targetLetter: 'M' },
  { word: 'RAIN', emoji: '🌧️', targetLetter: 'R' },
  { word: 'LION', emoji: '🦁', targetLetter: 'L' },
  { word: 'ELEPHANT', emoji: '🐘', targetLetter: 'E' },
  { word: 'HOUSE', emoji: '🏠', targetLetter: 'H' },
  { word: 'PENGUIN', emoji: '🐧', targetLetter: 'P' },
  { word: 'UNICORN', emoji: '🦄', targetLetter: 'U' },
  { word: 'WHALE', emoji: '🐋', targetLetter: 'W' },
  { word: 'NEST', emoji: '🪹', targetLetter: 'N' },
  { word: 'OWL', emoji: '🦉', targetLetter: 'O' },
  { word: 'QUEEN', emoji: '👑', targetLetter: 'Q' },
  { word: 'VIOLIN', emoji: '🎻', targetLetter: 'V' },
  { word: 'ZEBRA', emoji: '🦓', targetLetter: 'Z' },
  { word: 'KITE', emoji: '🪁', targetLetter: 'K' },
  { word: 'JAM', emoji: '🍯', targetLetter: 'J' },
  { word: 'GIFT', emoji: '🎁', targetLetter: 'G' },
  { word: 'ICE', emoji: '🧊', targetLetter: 'I' },
  { word: 'YARN', emoji: '🧶', targetLetter: 'Y' },
  { word: 'XYLOPHONE', emoji: '🎵', targetLetter: 'X' },
]

// Generate random letters for fish, ensuring the target letter is included
export const generateFishLetters = (targetLetter, count = 7) => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const letters = new Set([targetLetter])
  
  while (letters.size < count) {
    const randomLetter = alphabet[Math.floor(Math.random() * alphabet.length)]
    letters.add(randomLetter)
  }
  
  // Convert to array and shuffle
  const letterArray = Array.from(letters)
  for (let i = letterArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letterArray[i], letterArray[j]] = [letterArray[j], letterArray[i]]
  }
  
  return letterArray
}

// Get a random word, optionally excluding certain words
export const getRandomWord = (excludeWords = []) => {
  const available = WORDS.filter(w => !excludeWords.includes(w.word))
  if (available.length === 0) return WORDS[Math.floor(Math.random() * WORDS.length)]
  return available[Math.floor(Math.random() * available.length)]
}
