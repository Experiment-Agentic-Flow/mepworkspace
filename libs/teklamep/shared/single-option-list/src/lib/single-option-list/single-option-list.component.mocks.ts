/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class SingleOptionListComponentMocks {
  static get testObject() {
    return [{ name: 'testName1' }, { name: 'testName2' }, { name: 'testName3' }];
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
