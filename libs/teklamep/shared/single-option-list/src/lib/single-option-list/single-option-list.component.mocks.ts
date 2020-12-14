/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class SingleOptionListComponentMocks {
  static get testObject() {
    return [{ name: 'testName1' }, { name: 'testName2' }, { name: 'testName3' }];
  }

  static get testUnsortedObjects() {
    return [
      { name: 'Condensation pressure 2', code: 'MS610' },
      { name: 'Cool water', code: 'MS610' },
      { name: 'hot water', code: 'MS611' },
      { name: 'abnormal system', code: 'AB610' },
      { name: 'Condensation pressure 1', code: '64244675632499' },
      { name: 'condensation stuff', code: 'CS123610' },
      { name: 'Awesome system', code: 'MS610' },
      { name: 'Cool water 2', code: 'MS610' }
    ];
  }

  static get testSortedObjects() {
    return [
      { name: 'abnormal system', code: 'AB610' },
      { name: 'Awesome system', code: 'MS610' },
      { name: 'Condensation pressure 1', code: '64244675632499' },
      { name: 'Condensation pressure 2', code: 'MS610' },
      { name: 'condensation stuff', code: 'CS123610' },
      { name: 'Cool water', code: 'MS610' },
      { name: 'Cool water 2', code: 'MS610' },
      { name: 'hot water', code: 'MS611' }
    ];
  }

  static get testSortedObjectsWithAddedElement() {
    return [
      { name: 'abnormal system', code: 'AB610' },
      { name: 'Awesome system', code: 'MS610' },
      { name: 'Condensation pressure 1', code: '64244675632499' },
      { name: 'Condensation pressure 2', code: 'MS610' },
      { name: 'condensation stuff', code: 'CS123610' },
      { name: 'Cool water', code: 'MS610' },
      { name: 'Cool water 2', code: 'MS610' },
      { name: 'Cool water 3', code: 'MS610' },
      { name: 'hot water', code: 'MS611' }
    ];
  }

  static get testSortedObjectsReverse() {
    return this.testSortedObjects.reverse();
  }

  static get testSortedObjectsEdited() {
    return [
      { name: 'Awesome system', code: 'MS610' },
      { name: 'Condensation pressure 1', code: '64244675632499' },
      { name: 'Condensation pressure 2', code: 'MS610' },
      { name: 'condensation stuff', code: 'CS123610' },
      { name: 'Cool water', code: 'MS610' },
      { name: 'Cool water 2', code: 'MS610' },
      { name: 'Gbnormal system', code: 'AB610' },
      { name: 'hot water', code: 'MS611' }
    ];
  }

  static get testUnsortedObjectsEdited() {
    return [
      { name: 'Gbnormal system', code: 'AB610' },
      { name: 'Awesome system', code: 'MS610' },
      { name: 'Condensation pressure 1', code: '64244675632499' },
      { name: 'Condensation pressure 2', code: 'MS610' },
      { name: 'condensation stuff', code: 'CS123610' },
      { name: 'Cool water', code: 'MS610' },
      { name: 'Cool water 2', code: 'MS610' },
      { name: 'hot water', code: 'MS611' }
    ];
  }

  static get testSortedObjectsNew() {
    return [
      { name: 'abnormal system', code: 'AB610' },
      { name: 'Awesome system', code: 'MS610' },
      { name: 'black system', code: 'BL610' },
      { name: 'Condensation pressure 1', code: '64244675632499' },
      { name: 'Condensation pressure 2', code: 'MS610' },
      { name: 'condensation stuff', code: 'CS123610' },
      { name: 'Cool water', code: 'MS610' },
      { name: 'Cool water 2', code: 'MS610' },
      { name: 'hot water', code: 'MS611' }
    ];
  }

  static get testUnsortedObjectsNew() {
    return [
      { name: 'abnormal system', code: 'AB610' },
      { name: 'Awesome system', code: 'MS610' },
      { name: 'Condensation pressure 1', code: '64244675632499' },
      { name: 'Condensation pressure 2', code: 'MS610' },
      { name: 'condensation stuff', code: 'CS123610' },
      { name: 'Cool water', code: 'MS610' },
      { name: 'Cool water 2', code: 'MS610' },
      { name: 'hot water', code: 'MS611' },
      { name: 'black system', code: 'BL610' }
    ];
  }

  static get keyDownEventArrowDown() {
    return { key: 'ArrowDown' };
  }

  static get keyDownEventArrowUp() {
    return { key: 'ArrowUp' };
  }

  static get keyDownEventEnter() {
    return { key: 'Enter' };
  }

  static get keyDownEventTab() {
    return { key: 'Tab' };
  }

  static get defaultEvent() {
    return {};
  }
}
