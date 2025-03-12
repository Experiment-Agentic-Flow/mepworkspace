
export interface Enumerable<T> {
  forEach: (enumerator: (element: T) => void) => void;
  length: number;
  firstOrDefault: (test: (element: T) => boolean) => T | undefined; 
  find: (test: (element: T) => boolean) => T | undefined; // same as firstOrDefault
  filter: (test: (element: T) => boolean) => T[]; 
  any: (test: (element: T) => boolean) => boolean;
  last: (test: (element: T) => T) => T | undefined;
}