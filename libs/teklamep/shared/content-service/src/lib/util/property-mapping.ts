/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

export class PropertyMapping {
  static ProductTypeNameMap: Map<string, string[]> = new Map([
    ['bend', ['15 Elbow', '30 Elbow', '45 Elbow', '90 Elbow']],
    ['connection', ['Union']],
    ['coupling', ['Coupling']],
    ['doubletee', ['Cross']],
    ['endpiece', ['Cap']],
    ['reducer', ['Eccentric Reducer', 'Concentric Reducer']],
    ['tee', ['Tee']],
    ['flowpath', ['Pipe']],
    ['saddleroundround', ['Saddle']],
  ]);

  static ProductClassCategoryMap: Map<string, string> = new Map([
    ['elbow', 'bend'],
    ['union', 'connection'],
    ['coupling', 'coupling'],
    ['cross', 'deoubletee'],
    ['cap', 'endpiece'],
    ['reducer', 'reducer'],
    ['tee', 'tee'],
    ['saddle', 'saddleroundround'],
    ['pipe', 'flowpath'],
  ]);

  static productClassToCategory(productClass: string, productType: string) {
    return productClass === 'tee' && productType === 'saddle'
      ? this.ProductClassCategoryMap.get(productType)
      : this.ProductClassCategoryMap.get(productClass);
  }
}
