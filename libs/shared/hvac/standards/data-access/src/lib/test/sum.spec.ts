import { expect } from '@esm-bundle/chai';
import { sum } from '../sum';

describe('sum', () => {
  it('sums up 2 numbers', () => {
    expect(sum(1, 1)).to.equal(2);
    expect(sum(3, 12)).to.equal(15);
  });

  it('sums up negative numbers', () => {
    expect(sum(-1, -1)).to.equal(-2);
    expect(sum(-3, -12)).to.equal(-15);
  });
});