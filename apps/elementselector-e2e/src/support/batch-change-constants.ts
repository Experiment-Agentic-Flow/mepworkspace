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
      productClass: 'Tee',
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
      productClass: 'Tee',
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
      productClass: 'Elbow',
      manufacturerName: 'Trimble Generic',
      productLine: 'Copper',
      type: 'Elbow, 45°',
    },
    expectedSelectedProperties: ['Elbow, 45°'],
    expectedFittingsInput: 'Bend',
  };

  static readonly duct = {
    openMode: '',
    batchChangeProperties: {
      productType: 'Rectangular Duct',
      productClass: 'Duct',
      manufacturerName: 'Air Spiralo',
      productLine: 'Air Spiralo',
    },
    expectedSelectedProperties: [],
  };

  static readonly genericDuct = {
    openMode: '',
    batchChangeProperties: {
      manufacturerName: 'Trimble Generic',
      productLine: 'Unspecified Ventilation Ducts',
      productType:"Rectangular Duct",
      prductClass:"duct"
      
    },
    expectedSelectedProperties: [],
  };

  static readonly teeRect = {
    openMode: 'forfittings',
    batchChangeProperties: {
      productType: 'Rectangular Tee 45 S',
      productClass:"Tee",
      manufacturerName: 'Air Spiralo',
      productLine: 'Air Spiralo',
      type: 'Rectangular - T-piece 45°',
      width1: '170',
      width1Description: '170',
      height1: '70',
      height1Description: '70',
      width2: '170',
      width2Description: '170',
      height2: '70',
      height2Description: '70',
      width3: '170',
      width3Description: '170',
      height3: '70',
      height3Description: '70',
    },
    expectedSelectedProperties: ['Rectangular - T-piece 45°', '70 mm', '170 mm', '70 mm', '170 mm', '70 mm', '170 mm'],
    expectedFittingsInput: 'Tee',
  };

  static readonly genericTeeRect = {
    openMode: 'forfittings',
    batchChangeProperties: {
      productType: 'Rectangular Tee 45 R',
      productClass: 'tee',
      manufacturerName: 'Trimble Generic',
      productLine: 'Unspecified Ventilation Ducts',
      type: 'T piece 45°',
      width1: '100',
      width1Description: '100',
      height1: '200',
      height1Description: '200',
      width2: '100',
      width2Description: '100',
      height2: '200',
      height2Description: '200',
      width3: '100',
      width3Description: '100',
      height3: '200',
      height3Description: '200',
    },
    expectedSelectedProperties: ['T piece 45°', '200 mm', '100 mm', '200 mm', '100 mm', '200 mm', '100 mm'],
    expectedFittingsInput: 'Tee',
  };

  static readonly bendRect = {
    openMode: 'forfittings',
    batchChangeProperties: {
      productType: 'Rectangular Elbow 45 SH-ST',
      productClass: 'Elbow',
      manufacturerName: 'Air Spiralo',
      productLine: 'Air Spiralo',
      type: 'Rectangular - Bend 45°',
      width1: '170',
      width1Description: '170',
      height1: '70',
      height1Description: '70',
    },
    expectedSelectedProperties: ['Rectangular - Bend 45°', '70 mm', '170 mm'],
    expectedFittingsInput: 'Bend',
  };

  static readonly genericBendRect = {
    openMode: 'forfittings',
    batchChangeProperties: {
      productType: 'Rectangular Elbow 15 RH-ST',
      productClass: 'elbow',
      manufacturerName: 'Trimble Generic',
      productLine: 'Unspecified Ventilation Ducts',
      type: '15° sharp',
      width1: '100',
      width1Description: '100',
      height1: '200',
      height1Description: '200',
    },
    expectedSelectedProperties: ['15° sharp', '200 mm', '100 mm'],
    expectedFittingsInput: 'Bend',
  };

  static readonly SaddleRectRound = {
    openMode: 'forfittings',
    batchChangeProperties: {
      productType: 'Rectangular - Take-off for fitting L=60',
      productClass: 'saddle',
      manufacturerName: 'Air Spiralo',
      productLine: 'Air Spiralo',
      type: 'Rectangular - Take-off for fitting L=60'
    },
    expectedSelectedProperties: ['Rectangular - Take-off for fitting L=60'],
    expectedFittingsInput: 'Saddle',
  };
}
