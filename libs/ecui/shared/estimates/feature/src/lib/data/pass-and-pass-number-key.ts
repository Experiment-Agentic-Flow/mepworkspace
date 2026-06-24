import { Pass } from './pass';

export class PassAndPassNumberKey {
  pass: Pass | undefined;
  key: string;

  constructor(pass: Pass | undefined, key: string) {
    this.pass = pass;
    this.key = key;
  }
}
