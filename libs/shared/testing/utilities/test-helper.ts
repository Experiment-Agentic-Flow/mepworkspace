export function spyOnAllFunctions(obj: any) {
    for (const key in obj) {
      if (typeof obj[key] === 'function') {
        jest.spyOn(obj, key);
      }
    }
}