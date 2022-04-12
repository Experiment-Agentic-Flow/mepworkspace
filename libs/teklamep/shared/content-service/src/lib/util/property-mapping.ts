/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';

export class PropertyMapping {
  private static productTypeNameMap: Map<string, () => string[]> = new Map([
    ['bend', () => ['15 Elbow', '30 Elbow', '45 Elbow', '90 Elbow']],
    ['connection', () => ['Union']],
    ['coupling', () => ['Coupling']],
    ['doubletee', () => ['Cross']],
    ['endpiece', () => ['Cap']],
    ['reducer', () => ['Eccentric Reducer', 'Concentric Reducer']],
    ['tee', () => ['Tee']],
    ['flowpath', () => (UserConfig.FeatureFlags[UserConfig.showBendablePipes] ? ['Pipe', 'Bendable Pipe'] : ['Pipe'])],
    ['saddleroundround', () => ['Saddle']],
  ]);

  private static productClassCategoryMap: Map<string, string> = new Map([
    ['elbow', 'bend'],
    ['union', 'connection'],
    ['coupling', 'coupling'],
    ['cross', 'doubletee'],
    ['cap', 'endpiece'],
    ['reducer', 'reducer'],
    ['tee', 'tee'],
    ['saddle', 'saddleroundround'],
    ['pipe', 'flowpath'],
  ]);

  static get ProductTypeNameMap(): Map<string, () => string[]> {
    return this.productTypeNameMap;
  }

  static get ProductClassCategoryMap(): Map<string, string> {
    return this.productClassCategoryMap;
  }

  static productClassToCategory(productClass: string, productType: string) {
    return productClass === 'tee' && productType === 'saddle'
      ? this.ProductClassCategoryMap.get(productType)
      : this.ProductClassCategoryMap.get(productClass);
  }
}
