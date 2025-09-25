export function countFilterExpression(filterValue: any, selectedFilterOperation?: string) {
  if (selectedFilterOperation == null) {
    selectedFilterOperation = '=';
  }

  if (selectedFilterOperation === 'between') {
    return [
      [
        ['quantity', '>=', filterValue[0]],
        'and',
        ['quantity', '<=', filterValue[1]],
        'and',
        ['measureType', '=', 'count'],
        'and',
        ['assemblyType', '<>', 'C'],
        'and',
        ['assemblyType', '<>', 'L'],
        'and',
        ['assemblyType', '<>', 'LnC'],
      ],
      'or',
      [
        ['assemblyCount', '>=', filterValue[0]],
        'and',
        ['assemblyCount', '<=', filterValue[1]],
        'and',
        [['assemblyType', '=', 'C'], 'or', ['assemblyType', '=', 'LnC']],
      ],
    ];
  }

  return [
    [
      ['quantity', selectedFilterOperation, filterValue],
      'and',
      ['measureType', '=', 'count'],
      'and',
      ['assemblyType', '<>', 'C'],
      'and',
      ['assemblyType', '<>', 'L'],
      'and',
      ['assemblyType', '<>', 'LnC'],
    ],
    'or',
    [
      ['assemblyCount', selectedFilterOperation, filterValue],
      'and',
      [['assemblyType', '=', 'C'], 'or', ['assemblyType', '=', 'LnC']],
    ],
  ];
}

export function lengthFilterExpression(filterValue: any, selectedFilterOperation?: string) {
  if (selectedFilterOperation == null) {
    selectedFilterOperation = '=';
  }

  if (selectedFilterOperation === 'between') {
    return [
      [
        ['quantity', '>=', filterValue[0]],
        'and',
        ['quantity', '<=', filterValue[1]],
        'and',
        ['measureType', '=', 'length'],
        'and',
        ['assemblyType', '<>', 'C'],
        'and',
        ['assemblyType', '<>', 'L'],
        'and',
        ['assemblyType', '<>', 'LnC'],
      ],
      'or',
      [
        ['assemblyLength', '>=', filterValue[0]],
        'and',
        ['assemblyLength', '<=', filterValue[1]],
        'and',
        [['assemblyType', '=', 'L'], 'or', ['assemblyType', '=', 'LnC']],
      ],
    ];
  }

  return [
    [
      ['quantity', selectedFilterOperation, filterValue],
      'and',
      ['measureType', '=', 'length'],
      'and',
      ['assemblyType', '<>', 'C'],
      'and',
      ['assemblyType', '<>', 'L'],
      'and',
      ['assemblyType', '<>', 'LnC'],
    ],
    'or',
    [
      ['assemblyLength', selectedFilterOperation, filterValue],
      'and',
      [['assemblyType', '=', 'L'], 'or', ['assemblyType', '=', 'LnC']],
    ],
  ];
}
