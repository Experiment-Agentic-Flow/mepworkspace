import { collectDeepDifferences } from './object-difference-collector.test-utils';

describe('collectDeepDifferences', () => {
  const keysToRemove = new Set<string>();

  it('should report differences when keysToIgnore is not provided', () => {
    const expected = {
      costItemsByCode: {
        labor: {
          id: 'expected-id',
        },
      },
    };
    const actual = {
      costItemsByCode: {
        labor: {
          id: 'actual-id',
        },
      },
    };

    const differences = collectDeepDifferences(expected, actual, keysToRemove);

    expect(differences.length).toBe(1);
    expect(differences[0]).toBe('$.costItemsByCode.labor.id: expected "expected-id" but got "actual-id"');
  });

  it('should ignore paths matched by ** and * wildcard segments when costItemsByCode pattern is provided', () => {
    const expected = {
      estimate: {
        costItemsByCode: {
          labor: {
            id: 'expected-id',
          },
        },
      },
    };
    const actual = {
      estimate: {
        costItemsByCode: {
          labor: {
            id: 'actual-id',
          },
        },
      },
    };

    const differences = collectDeepDifferences(
      expected,
      actual,
      keysToRemove,
      ['**.costItemsByCode.*.id']
    );

    expect(differences).toEqual([]);
  });

  it('should ignore wbs item ids when pattern matches nested parent paths', () => {
    const expected = {
      parentA: {
        parentB: {
          wbsItemsByCode: {
            item1: {
              id: 1,
            },
          },
        },
      },
    };
    const actual = {
      parentA: {
        parentB: {
          wbsItemsByCode: {
            item1: {
              id: 2,
            },
          },
        },
      },
    };

    const differences = collectDeepDifferences(
      expected,
      actual,
      keysToRemove,
      ['**.wbsItemsByCode.*.id']
    );

    expect(differences).toEqual([]);
  });

  it('should keep unmatched differences when * treats one segment and pattern only covers costItemsByCode', () => {
    const expected = {
      costItemsByCode: {
        labor: {
          id: 'same-id',
        },
      },
      wbsItemsByCode: {
        wbsA: {
          id: 'expected-id',
        },
      },
    };
    const actual = {
      costItemsByCode: {
        labor: {
          id: 'same-id',
        },
      },
      wbsItemsByCode: {
        wbsA: {
          id: 'actual-id',
        },
      },
    };

    const differences = collectDeepDifferences(
      expected,
      actual,
      keysToRemove,
      ['**.costItemsByCode.*.id']
    );

    expect(differences.length).toBe(1);
    expect(differences[0]).toBe('$.wbsItemsByCode.wbsA.id: expected "expected-id" but got "actual-id"');
  });

  it('should ignore differences when ** matches zero parent segments', () => {
    const expected = {
      id: 'expected-id',
    };
    const actual = {
      id: 'actual-id',
    };

    const differences = collectDeepDifferences(
      expected,
      actual,
      keysToRemove,
      ['**.id']
    );

    expect(differences).toEqual([]);
  });

  it('should ignore differences when pattern uses root-anchored $ prefix', () => {
    const expected = {
      estimate: {
        totals: {
          id: 'expected-id',
        },
      },
    };
    const actual = {
      estimate: {
        totals: {
          id: 'actual-id',
        },
      },
    };

    const differences = collectDeepDifferences(
      expected,
      actual,
      keysToRemove,
      ['$.estimate.totals.id']
    );

    expect(differences).toEqual([]);
  });

  it('should not ignore differences when wildcard pattern does not match the actual path', () => {
    const expected = {
      estimate: {
        totals: {
          id: 'expected-id',
        },
      },
    };
    const actual = {
      estimate: {
        totals: {
          id: 'actual-id',
        },
      },
    };

    const differences = collectDeepDifferences(
      expected,
      actual,
      keysToRemove,
      ['**.costItemsByCode.*.id']
    );

    expect(differences.length).toBe(1);
    expect(differences[0]).toBe('$.estimate.totals.id: expected "expected-id" but got "actual-id"');
  });

  it('should ignore parentWbsItemId differences when matched by wbsItemsByCode wildcard path', () => {
    const expected = {
      items: [
        {
          wbsItemsByCode: {
            'RSMeans#2': {
              parentWbsItemId: 'expected-parent-id',
            },
          },
        },
      ],
    };
    const actual = {
      items: [
        {
          wbsItemsByCode: {
            'RSMeans#2': {
              parentWbsItemId: 'actual-parent-id',
            },
          },
        },
      ],
    };

    const differences = collectDeepDifferences(
      expected,
      actual,
      keysToRemove,
      ['**.wbsItemsByCode.*.parentWbsItemId']
    );

    expect(differences).toEqual([]);
  });

  it('should not ignore itemId when ignore patterns only cover id and parentWbsItemId', () => {
    const expected = {
      footer: {
        _data: {
          costItemsByCode: {
            Labor: {
              itemId: '@expected-item-id',
            },
          },
        },
      },
    };
    const actual = {
      footer: {
        _data: {
          costItemsByCode: {
            Labor: {
              itemId: '@actual-item-id',
            },
          },
        },
      },
    };

    const differences = collectDeepDifferences(
      expected,
      actual,
      keysToRemove,
      [
        '**.costItemsByCode.*.id',
        '**.wbsItemsByCode.*.id',
        '**.wbsItemsByCode.*.parentWbsItemId'
      ]
    );

    expect(differences.length).toBe(1);
    expect(differences[0]).toBe('$.footer._data.costItemsByCode.Labor.itemId: expected "@expected-item-id" but got "@actual-item-id"');
  });

  it('should ignore itemId when explicitly matched by ignore pattern', () => {
    const expected = {
      footer: {
        _data: {
          costItemsByCode: {
            Labor: {
              itemId: '@expected-item-id',
            },
          },
        },
      },
    };
    const actual = {
      footer: {
        _data: {
          costItemsByCode: {
            Labor: {
              itemId: '@actual-item-id',
            },
          },
        },
      },
    };

    const differences = collectDeepDifferences(
      expected,
      actual,
      keysToRemove,
      ['**.itemId']
    );

    expect(differences).toEqual([]);
  });

  it('should exclude keys in keysToRemove from comparison when they differ', () => {
    const expected = {
      id: 'same-id',
      _metadata: 'expected-meta',
    };
    const actual = {
      id: 'same-id',
      _metadata: 'actual-meta',
    };

    const differences = collectDeepDifferences(expected, actual, new Set(['_metadata']));

    expect(differences).toEqual([]);
  });

  it('should treat null values as removed during sanitization when comparing objects', () => {
    const expected = {
      id: 'same-id',
      name: null,
    };
    const actual = {
      id: 'same-id',
      name: null,
    };

    const differences = collectDeepDifferences(expected, actual, keysToRemove);

    expect(differences).toEqual([]);
  });

  it('should report array length mismatch when arrays have different sizes', () => {
    const expected = { items: [1, 2, 3] };
    const actual = { items: [1, 2] };

    const differences = collectDeepDifferences(expected, actual, keysToRemove);

    expect(differences.length).toBeGreaterThanOrEqual(1);
    expect(differences[0]).toContain('$.items: array length mismatch');
    expect(differences[0]).toContain('expected 3');
    expect(differences[0]).toContain('actual 2');
  });

  it('should report type mismatch when expected is an object but actual is an array', () => {
    const expected = { items: { a: 1 } };
    const actual = { items: [1] };

    const differences = collectDeepDifferences(expected, actual, keysToRemove);

    expect(differences.length).toBe(1);
    expect(differences[0]).toContain('$.items: type mismatch');
  });

  it('should not report differences when numeric values are within epsilon tolerance', () => {
    const expected = { amount: 1.0000001 };
    const actual = { amount: 1.0000002 };

    const differences = collectDeepDifferences(expected, actual, keysToRemove);

    expect(differences).toEqual([]);
  });

  it('should report differences when numeric values exceed epsilon tolerance', () => {
    const expected = { amount: 1.0 };
    const actual = { amount: 2.0 };

    const differences = collectDeepDifferences(expected, actual, keysToRemove);

    expect(differences.length).toBe(1);
    expect(differences[0]).toBe('$.amount: expected 1 but got 2');
  });
});
