/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class BatchChangeConstants {
  static readonly pipe = {
    openMode: '',
    batchChangeProperties: {
      manufacturerName: 'Trimble Generic',
      productLine: 'Copper',
    },
    expectedSelectedProperties: [],
  };

  static readonly tee = {
    openMode: 'forfittings',
    batchChangeProperties: {
      productType: 'Tee',
      manufacturerName: 'Trimble Generic',
      productLine: 'Copper',
      type: 'T piece',
      diameter1: '8',
      diameter1Description: '8',
    },
    expectedSelectedProperties: ['T piece', '8 mm'],
    expectedFittingsInput: 'Tee',
  };

  static readonly saddle = {
    openMode: 'forfittings',
    batchChangeProperties: {
      productType: 'Saddle',
      manufacturerName: 'Trimble Generic',
      productLine: 'Steel',
      type: 'Saddle 90° threaded',
      diameter1: '21.3',
      diameter1Description: 'DN15',
    },
    expectedSelectedProperties: ['Saddle 90° threaded', 'DN 15'],
    expectedFittingsInput: 'Saddle',
  };

  static readonly bend = {
    openMode: 'forfittings',
    batchChangeProperties: {
      productType: '45 Elbow',
      manufacturerName: 'Trimble Generic',
      productLine: 'Copper',
      type: 'Elbow, 45°',
    },
    expectedSelectedProperties: ['Elbow, 45°'],
    expectedFittingsInput: 'Bend',
  };
}
