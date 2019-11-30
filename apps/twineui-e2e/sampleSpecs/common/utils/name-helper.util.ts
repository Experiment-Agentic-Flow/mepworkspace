
//Method to generate dynamic input

export function generateUniqueName(): string {

  const min = 65;

  const max = 90;

  const a1 = Math.floor(Math.random() * (max - min + 1) + min);

  const a2 = Math.floor(Math.random() * (max - min + 1) + min);

  const a3 = Math.floor(Math.random() * (max - min + 1) + min);

  const a4 = Math.floor(Math.random() * (max - min + 1) + min);

  return String.fromCharCode(a1, a2, a3, a4);
  
};