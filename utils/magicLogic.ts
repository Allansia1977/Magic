import { GridCell } from '../types';
import { GRID_COLS, TOTAL_NUMBERS } from '../constants';

/**
 * Generates the magic grid.
 * Rule: 
 * - Grid contains numbers 1 to 99 shuffled randomly.
 * - The cell at the second row, first column (Index 9) acts as the hint key.
 * - Hint Logic: The chosen number corresponds to the Key Value minus the offset.
 * - Implementation: Key Value = Chosen Number + Offset.
 * - Wrapping: If Key Value > 99, wrap around (e.g., 100 -> 1).
 */
export const generateMagicGrid = (chosenNumber: number, offset: number): GridCell[] => {
  // 1. Initialize grid with numbers 1 to 99
  const numbers = Array.from({ length: TOTAL_NUMBERS }, (_, i) => i + 1);
  
  // 2. Shuffle randomly (Fisher-Yates)
  for (let i = numbers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
  }

  // 3. Apply Hint Logic
  // Target position: Second row, first number.
  // With 9 columns, Row 1 is indices 0-8, Row 2 starts at index 9.
  const hintIndex = GRID_COLS; 
  
  // Calculate the key value to place at the hint position
  // Rule: "Hint is number at location minus offset" -> Chosen = Key - Offset
  // So Key = Chosen + Offset
  let hintValue = chosenNumber + offset;
  
  // Handle boundary
  while (hintValue > TOTAL_NUMBERS) {
    hintValue -= TOTAL_NUMBERS;
  }

  // Find where the required hint value is currently located
  const currentPos = numbers.indexOf(hintValue);
  
  // Swap the hint value to the target position (hintIndex)
  if (currentPos !== -1 && currentPos !== hintIndex) {
    [numbers[hintIndex], numbers[currentPos]] = [numbers[currentPos], numbers[hintIndex]];
  }

  // 4. Convert to GridCells
  return numbers.map((val, idx) => ({
    value: val,
    isChosen: val === chosenNumber,
    id: `cell-${idx}-${val}`
  }));
};