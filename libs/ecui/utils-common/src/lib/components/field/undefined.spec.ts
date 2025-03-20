import { Undefined } from './undefined';

describe('Undefined', () => {
  it('should convert Undefined to zero or one or to input value', () => {
    expect(Undefined.toZero(undefined)).toEqual(0);
    expect(Undefined.toZero(1)).toEqual(1);

    expect(Undefined.toOne(undefined)).toEqual(1);
    expect(Undefined.toOne(0)).toEqual(0);

    expect(Undefined.toValue(undefined, 0)).toEqual(0);
    expect(Undefined.toValue(1, 0)).toEqual(1);

    expect(Undefined.toFalse(undefined)).toEqual(false);
    expect(Undefined.toFalse(false)).toEqual(false);
    expect(Undefined.toFalse(true)).toEqual(true);
  });
});
