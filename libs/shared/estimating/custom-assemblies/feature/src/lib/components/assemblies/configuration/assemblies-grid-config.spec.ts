// import { TestBed } from '@angular/core/testing';
// import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
// import { AssembliesGridColumnDefinition } from './assemblies-grid-column-definition';
// import { AssembliesGridConfig } from './assemblies-grid-config';

// describe('AssembliesGridConfig', () => {
//   beforeEach(() => {
//     TestBed.configureTestingModule({
//       imports: [TranslocoTestingModule],
//       providers: [
//         AssembliesGridConfig,
//         AssembliesGridColumnDefinition,
//         { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
//       ],
//     });
//   });

//   it('should provide the right columns to the grid', () => {
//     const dataFields = ['assetName', 'createdDate', 'modifiedDate'];
//     const config = TestBed.inject(AssembliesGridConfig);

//     expect(config.options.columns.length).toEqual(dataFields.length);
//     dataFields.forEach((dataField, index) => {
//       expect(config.options.columns[index].dataField).toEqual(dataField);
//     });
//   });

//   describe('getGridOptions', () => {
//     it('should  return the grid options', () => {
//       const gridConfig = TestBed.inject(AssembliesGridConfig);
//       const gridOptions = gridConfig.getGridOptions();

//       expect(gridOptions).toEqual(gridConfig.options);
//     });
//   });
// });
