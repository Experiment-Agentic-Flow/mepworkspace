import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { GaugesGridColumnDefinition } from './gauges-grid-column-definition';

// describe('GaugesGridColumnDefinition', () => {
//   beforeEach(() => {
//     TestBed.configureTestingModule({
//       imports: [TranslocoTestingModule],
//       providers: [GaugesGridColumnDefinition],
//     });
//   });

//   describe('configure gauges columns', () => {
//     const cases = [
//       {
//         propertyName: 'description',
//         expected: {
//           dataField: 'assetName',
//           caption: 'caption',
//           allowSorting: false,
//           allowFiltering: false,
//           width: '50%',
//         },
//       },
//       {
//         propertyName: 'creationDate',
//         expected: {
//           dataField: 'createdDate',
//           caption: 'caption',
//           cssClass: 'read-only-cell',
//           allowSorting: false,
//           allowFiltering: false,
//           visible: false,
//         },
//       },
//       {
//         propertyName: 'modificationDate',
//         expected: {
//           dataField: 'modifiedDate',
//           cssClass: 'read-only-cell',
//           caption: 'caption',
//           allowResizing: false,
//           allowSorting: false,
//           allowFiltering: false,
//           width: '50%',
//         },
//       },
//     ];
//     cases.forEach((testData) => {
//       it(`should provide the ${testData.propertyName} column`, () => {
//         const transloco = TestBed.inject(TranslocoService);
//         transloco.translate = () => {
//           return <any>'caption';
//         };

//         const definitions = TestBed.inject(GaugesGridColumnDefinition);

//         Object.keys(testData.expected).forEach((key) => {
//           expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
//         });
//       });
//     });
//   });
// });
