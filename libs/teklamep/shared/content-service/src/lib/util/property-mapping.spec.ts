/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { PropertyMapping } from './property-mapping';

describe('PropertyMapping', () => {
  const productClassCategoryMap: Map<string, string> = new Map([
    ['saddle', 'saddleroundround'],
    ['tee', 'tee'],
  ]);

  it('should get the correct product type name map ', () => {
    expect(PropertyMapping.ProductTypeNameMap).toEqual((PropertyMapping as any).productTypeNameMap);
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