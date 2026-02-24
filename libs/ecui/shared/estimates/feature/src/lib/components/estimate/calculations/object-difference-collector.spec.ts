import { collectDeepDifferences } from './object-difference-collector.test-utils';

describe('collectDeepDifferences', () => {
  const metadataKeysToRemove = new Set<string>();
  const circularKeys = new Set<string>();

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

    const differences = collectDeepDifferences(expected, actual, metadataKeysToRemove, circularKeys);

    expect(differences.length).toBe(1);
    expect(differences[0]).toContain('$.costItemsByCode.labor.id');
  });

  it('should ignore paths matched by ** and * wildcard segments', () => {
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
      metadataKeysToRemove,
      circularKeys,
      ['**.costItemsByCode.*.id']
    );

    expect(differences).toEqual([]);
  });

  it('should ignore wbs item ids with nested parent paths', () => {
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
      metadataKeysToRemove,
      circularKeys,
      ['**.wbsItemsByCode.*.id']
    );

    expect(differences).toEqual([]);
  });

  it('should treat * as one segment and keep unmatched differences', () => {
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
      metadataKeysToRemove,
      circularKeys,
      ['**.costItemsByCode.*.id']
    );

    expect(differences.length).toBe(1);
    expect(differences[0]).toContain('$.wbsItemsByCode.wbsA.id');
  });

  it('should allow ** to match zero parent segments', () => {
    const expected = {
      id: 'expected-id',
    };
    const actual = {
      id: 'actual-id',
    };

    const differences = collectDeepDifferences(
      expected,
      actual,
      metadataKeysToRemove,
      circularKeys,
      ['**.id']
    );

    expect(differences).toEqual([]);
  });

  it('should support patterns with root prefix', () => {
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
      metadataKeysToRemove,
      circularKeys,
      ['$.estimate.totals.id']
    );

    expect(differences).toEqual([]);
  });

  it('should not ignore when wildcard pattern does not match', () => {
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
      metadataKeysToRemove,
      circularKeys,
      ['**.costItemsByCode.*.id']
    );

    expect(differences.length).toBe(1);
    expect(differences[0]).toContain('$.estimate.totals.id');
  });

  it('should ignore parentWbsItemId differences matched by wbsItemsByCode wildcard path', () => {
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
      metadataKeysToRemove,
      circularKeys,
      ['**.wbsItemsByCode.*.parentWbsItemId']
    );

    expect(differences).toEqual([]);
  });

  it('should not ignore itemId with current estimate ignore patterns', () => {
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
      metadataKeysToRemove,
      circularKeys,
      [
        '**.costItemsByCode.*.id',
        '**.wbsItemsByCode.*.id',
        '**.wbsItemsByCode.*.parentWbsItemId'
      ]
    );

    expect(differences.length).toBe(1);
    expect(differences[0]).toContain('$.footer._data.costItemsByCode.Labor.itemId');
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
      metadataKeysToRemove,
      circularKeys,
      ['**.itemId']
    );

    expect(differences).toEqual([]);
  });
});
