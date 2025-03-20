import { KeyValueOriginalOrderPipe } from './key-value-original-order.pipe';

describe('CamelCaseSplitPipe', () => {
  let pipe: KeyValueOriginalOrderPipe;

  beforeEach(() => {
    pipe = new KeyValueOriginalOrderPipe();
  });

  it('should return keys and values in the original order', () => {
    expect(
      pipe.transform({
        length: 'A',
        count: 'B',
        search: 'C',
        polygon: 'D',
      })
    ).toEqual([
      {
        key: 'length',
        value: 'A',
      },
      {
        key: 'count',
        value: 'B',
      },
      {
        key: 'search',
        value: 'C',
      },
      {
        key: 'polygon',
        value: 'D',
      },
    ]);
  });
});
