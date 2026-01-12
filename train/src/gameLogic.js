// Game logic for Train to Totpur

let currentSequentialIndex = 0; // Track sequential position for level 1

/**
 * Generates a random alphabet sequence
 * @param {number} length - Number of letters in sequence (default: 4)
 * @returns {Array<string>} Array of letters
 */
export function generateSequence(length = 4) {
  const startIndex = Math.floor(Math.random() * (26 - length + 1));
  const sequence = [];
  
  for (let i = 0; i < length; i++) {
    sequence.push(String.fromCharCode(65 + startIndex + i)); // 65 is 'A'
  }
  
  return sequence;
}

/**
 * Generates a sequential alphabet sequence starting from current index
 * @param {number} length - Number of letters in sequence
 * @returns {Array<string>} Array of sequential letters
 */
export function generateSequentialSequence(length = 3) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const sequence = [];
  
  for (let i = 0; i < length; i++) {
    const letterIndex = (currentSequentialIndex + i) % alphabet.length;
    sequence.push(alphabet[letterIndex]);
  }
  
  // Move forward by length for next round
  currentSequentialIndex = (currentSequentialIndex + length) % alphabet.length;
  
  return sequence;
}

/**
 * Creates a new game round
 * @param {number} sequenceLength - Length of sequence (default: 3 for 3 carriages)
 * @param {number} level - Game level (1: Sequential, 2: Random)
 * @returns {Object} Game state with sequence, missingIndex, and answer
 */
export function createNewRound(sequenceLength = 3, level = 1) {
  let fullSequence;
  
  if (level === 1) {
    // Level 1: Sequential letters (A, B, C, D, E, F, ...)
    fullSequence = generateSequentialSequence(sequenceLength);
  } else {
    // Level 2: Random letters (current behavior)
    fullSequence = generateSequence(sequenceLength);
  }
  
  const missingIndex = Math.floor(Math.random() * fullSequence.length);
  const answer = fullSequence[missingIndex];
  
  return {
    fullSequence,
    missingIndex,
    answer,
    userInput: null,
    isComplete: false,
    level: level
  };
}

/**
 * Resets the sequential index to start from A again
 */
export function resetSequentialIndex() {
  currentSequentialIndex = 0;
}

/**
 * Validates user input
 * @param {string} key - The key pressed (A-Z)
 * @param {string} answer - The correct answer
 * @returns {boolean} True if correct
 */
export function validateInput(key, answer) {
  return key.toUpperCase() === answer.toUpperCase();
}

/**
 * Checks if a key is a valid letter (A-Z)
 * @param {string} key - The key to check
 * @returns {boolean} True if valid
 */
export function isValidLetter(key) {
  const upperKey = key.toUpperCase();
  return upperKey.length === 1 && upperKey >= 'A' && upperKey <= 'Z';
}

