export function generateUniqueName(length: number, inputType: string = "alphabet"): string {

  const alphabets = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const alphanumericCharacters = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

  return  generateRandomCharacters(inputType === 'alphabet' ? alphabets : (inputType === 'numeric' ? numbers : alphanumericCharacters), length);
};

function generateRandomCharacters(characters, length): string {
  const charactersLength = characters.length;
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  };
  return result.trim();
};

export function generateRandomDecimalValue(precisionValue: number): number {
  const precision = precisionValue; 
  let randomDecimalValue: number;
  randomDecimalValue = Math.floor(Math.random() * (10 * precision - 1 * precision) + 1 * precision) / (1*precision);
  return randomDecimalValue;
};