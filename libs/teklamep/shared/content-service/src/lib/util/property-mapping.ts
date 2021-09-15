/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

export class PropertyMapping {
  static ProductClassNameMap: Map<string, string> = new Map([
    ['bend', 'Elbow'],
    ['connection', 'Connection'],
    ['coupling', 'Coupling'],
    ['doubletee', 'Doubletee'],
    ['endpiece', 'Endpiece'],
    ['reducer', 'Reducer'],
    ['tee', 'Tee'],
    ['flowpath', 'Pipe'],
  ]);
}
