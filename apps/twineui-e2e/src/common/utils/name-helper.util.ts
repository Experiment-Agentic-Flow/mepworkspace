export function generateUniqueName(length: number, inputType: string = "alphabet"): string {

  const alphabets = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const alphanumericCharacters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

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