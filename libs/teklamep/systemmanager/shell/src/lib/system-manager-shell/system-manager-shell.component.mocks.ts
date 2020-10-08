/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class SystemManagerComponentMocks {
  static get testUniqueSystemNameCodeListAscending() {
    return [
      { name: 'abnormal system', code: 'AB610' },
      { name: 'Awesome system', code: 'MS610' },
      { name: 'Awesome system 2', code: 'MS610' },
      { name: 'Condensation pressure 1', code: '64244675632499' },
      { name: 'Condensation pressure 2', code: 'MS610' },
      { name: 'condensation stuff', code: 'CS123610' },
      { name: 'Cool water', code: 'MS610' },
      { name: 'Cool water -1', code: 'MS610' },
      { name: 'Cool water 0', code: 'MS610' },
      { name: 'Cool water 1', code: 'MS610' },
      { name: 'Cool water 2', code: 'MS610' },
      { name: 'Cool water 6', code: 'MS610' },
      { name: 'hot water', code: 'MS611' }
    ];
  }

  static get testUniqueSystemNameCodeListDescending() {
    return this.testUniqueSystemNameCodeListAscending.reverse();
  }

  static get testUniqueSystemNameCodeListShuffled() {
    return [
      { name: 'Cool water 1', code: 'MS610' },
      { name: 'hot water', code: 'MS611' },
      { name: 'Condensation pressure 1', code: '64244675632499' },
      { name: 'Cool water 6', code: 'MS610' },
      { name: 'Condensation pressure 2', code: 'MS610' },
      { name: 'condensation stuff', code: 'CS123610' },
      { name: 'Awesome system', code: 'MS610' },
      { name: 'Cool water', code: 'MS610' },
      { name: 'Cool water -1', code: 'MS610' },
      { name: 'abnormal system', code: 'AB610' },
      { name: 'Cool water 0', code: 'MS610' },
      { name: 'Awesome system 2', code: 'MS610' },
      { name: 'Cool water 2', code: 'MS610' }
    ];
  }
}
