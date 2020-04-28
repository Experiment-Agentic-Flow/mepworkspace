/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { using } from 'jasmine-test-cases';
import { VirtualArrayPipe } from './virtual-array.pipe';

describe('VirtualArrayPipe', () => {
  it('create an instance', () => {
    const pipe = new VirtualArrayPipe();
    expect(pipe).toBeTruthy();
  });
  using
    .cases([undefined], [0], [null])
    .it('transform method - invalid value ', value => {
      const pipe = new VirtualArrayPipe();
      expect(pipe.transform(value)).toEqual([]);
    });

  it('transform method - valid value', () => {
    const pipe = new VirtualArrayPipe();
    expect(pipe.transform(12)).toEqual(new Array(12));
  });
});
