/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

export class PropertyMapping {
  static ProductClassNameMap: Map<string, string> = new Map([
    ['bend', 'Elbow'],
    ['connection', 'Union'],
    ['coupling', 'Coupling'],
    ['doubletee', 'Cross'],
    ['endpiece', 'Cap'],
    ['reducer', 'Reducer'],
    ['tee', 'Tee'],
    ['flowpath', 'Pipe'],
  ]);
}
