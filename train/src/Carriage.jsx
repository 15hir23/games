import React from 'react';
import './Carriage.css';

export default function Carriage({ letter, isMissing, isShaking }) {
  const displayLetter = letter === null ? '?' : letter;
  
  return (
    <div className={`carriage ${isShaking ? 'shake' : ''}`}>
      <div className="carriage-window">
        <span className="carriage-letter">
          {displayLetter}
        </span>
      </div>
    </div>
  );
}

