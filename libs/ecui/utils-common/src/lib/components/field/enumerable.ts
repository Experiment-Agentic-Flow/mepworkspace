
export interface Enumerable<T> {
  forEach: (enumerator: (element: T) => void) => void;
  length: number;
  find: (test: (element: T) => boolean) => T | undefined; // same as firstOrDefault
  filter: (test: (element: T) => boolean) => T[];
  last: (test: (element: T) => T) => T | undefined;
}