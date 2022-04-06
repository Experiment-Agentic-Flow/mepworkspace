/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  dnUnit,
  inchUnit,
  mmUnit,
  getDiameterDisplayName,
  getDiameterGroupName,
  getLowerCaseDisplayName
} from '@hcworkspace/teklamep/contentbrowser/util';

describe('UtilData', () => {
  [
    { itemName: '50DN', expectedGroup: dnUnit },
    { itemName: "50''", expectedGroup: inchUnit },
    { itemName: '20', expectedGroup: mmUnit },
  ].forEach((args) => {
    it('getDiameterGroupName', () => {
      const group = getDiameterGroupName(args.itemName);

      expect(group).toEqual(args.expectedGroup);
    });
  });

  [
    { itemName: '50 DN', expectedDisplayName: '50 DN' },
    { itemName: "3/8''", expectedDisplayName: '3/8 in' },
    { itemName: '20', expectedDisplayName: '20 mm' },
  ].forEach((args) => {
    it('getDiameterDisplayName', () => {
      const name = getDiameterDisplayName(args.itemName);

      expect(name).toEqual(args.expectedDisplayName);
    });
  });

  [
    { itemName: 'STANDARD', expectedDisplayName: 'Standard' },
    { itemName: 'DYNAMIC', expectedDisplayName: 'Dynamic' },
    { itemName: 'STANDARD_NOCONTROL', expectedDisplayName: 'Standard nocontrol' },
    { itemName: 'STANDARD-NOCONTROL', expectedDisplayName: 'Standard nocontrol' },
  ].forEach((args) => {
    it('getLowerCaseDisplayName', () => {
      const name = getLowerCaseDisplayName(args.itemName);

      expect(name).toEqual(args.expectedDisplayName);
    });
  });
});
