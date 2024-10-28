export function spyOnAllFunctions(obj: any) {
  for (const key in obj) {
    if (typeof obj[key] === 'function') {
      jest.spyOn(obj, key);
    }
  }
}

export function arrayMatch(expected, actual) {
  if (expected.length !== actual.length) {
    return false;
  }
  return expected.every((expectedElement, index) => JSON.stringify(expectedElement) === JSON.stringify(actual[index]));
}
