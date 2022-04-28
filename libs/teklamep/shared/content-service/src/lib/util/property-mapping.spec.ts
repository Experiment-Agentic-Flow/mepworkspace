/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { PropertyMapping } from './property-mapping';

describe('PropertyMapping', () => {
  const productClassCategoryMap: Map<string, string> = new Map([
    ['saddle', 'saddleroundround'],
    ['tee', 'tee'],
  ]);

  it('should get the correct product type name map ', () => {
    expect(PropertyMapping.ProductTypeNameMap).toEqual((PropertyMapping as any).productTypeNameMap);
  });

  [
    { fitting: 'flowpath', showBendableFeatureFlagValue: true, expectedProductType: ['Pipe', 'Bendable Pipe'] },
    { fitting: 'flowpath', showBendableFeatureFlagValue: false, expectedProductType: ['Pipe'] },
    {
      fitting: 'bend',
      showBendableFeatureFlagValue: false,
      expectedProductType: ['15 Elbow', '30 Elbow', '45 Elbow', '90 Elbow'],
    },
    { fitting: 'connection', showBendableFeatureFlagValue: false, expectedProductType: ['Union'] },
    { fitting: 'coupling', showBendableFeatureFlagValue: false, expectedProductType: ['Coupling'] },
    { fitting: 'doubletee', showBendableFeatureFlagValue: false, expectedProductType: ['Cross'] },
    { fitting: 'endpiece', showBendableFeatureFlagValue: false, expectedProductType: ['Cap'] },
    {
      fitting: 'reducer',
      showBendableFeatureFlagValue: false,
      expectedProductType: ['Eccentric Reducer', 'Concentric Reducer'],
    },
    { fitting: 'tee', showBendableFeatureFlagValue: false, expectedProductType: ['Tee'] },
    { fitting: 'saddleroundround', showBendableFeatureFlagValue: false, expectedProductType: ['Saddle'] },
  ].forEach((args) => {
    it('should get the correct product type ', () => {
      (UserConfig as any).featureFlags = { ShowBendablePipes: args.showBendableFeatureFlagValue };

      const productType = PropertyMapping.ProductTypeNameMap.get(args.fitting)();

      expect(productType).toEqual(args.expectedProductType);
    });
  });

  it('should get the correct product class category map ', () => {
    expect(PropertyMapping.ProductClassCategoryMap).toEqual((PropertyMapping as any).productClassCategoryMap);
  });

  [
    { class: 'tee', type: 'saddle', expectedResult: 'saddleroundround' },
    { class: 'tee', type: 'tee', expectedResult: 'tee' },
  ].forEach((entry) => {
    it('should get the correct category based on product class and type', () => {
      spyOnProperty(PropertyMapping as any, 'ProductClassCategoryMap', 'get').and.returnValue(productClassCategoryMap);

      const result = PropertyMapping.productClassToCategory(entry.class, entry.type);

      expect(result).toEqual(entry.expectedResult);
    });
  });
});
