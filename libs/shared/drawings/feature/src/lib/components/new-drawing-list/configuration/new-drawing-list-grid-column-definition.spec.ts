import { TestBed } from '@angular/core/testing';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { ScalesService } from '../../../services/scales.service';
import { MockModule } from 'ng-mocks';
import { NewDrawingListGridColumnDefinition } from './new-drawing-list-grid-column-definition';

describe('NewDrawingListGridColumnDefinition', () =>
{
  beforeEach(() => {
    const scalesServiceStub = {
      scales$: of([]),
    };
    TestBed.configureTestingModule({
      imports: [MockModule(NgSelectModule), TranslocoTestingModule],
      providers: [NewDrawingListGridColumnDefinition,
        { provide: ScalesService, useFactory: () => scalesServiceStub },
      { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      { propertyName: 'selection', expected: { type:'selection', headerCellTemplate: 'multiSelection', width: '7%' } },
      { propertyName: 'thumbnailPath', expected: { dataField: 'thumbnailPath', alignment: 'left', cssClass: 'read-only-cell', width: '13%' } },
      { propertyName: 'name', expected: { dataField: 'name', alignment: 'left', allowSorting: true, cssClass: 'read-only-cell', width: '20%' } },
      { propertyName: 'hasAnnotations', expected: { dataField: 'hasAnnotations', alignment: 'left', cssClass: 'read-only-cell', width: '10%' } },
      { propertyName: 'status', expected: { dataField: 'status', alignment: 'left', cssClass: 'read-only-cell', width: '15%' } },
      { propertyName: 'scale', expected: { dataField: 'scaleId', alignment: 'left', cssClass: 'read-only-cell', width: '15%' } },
      { propertyName: 'uploaded', expected: { dataField: 'createdDate', alignment: 'left', cssClass: 'read-only-cell', dataType: 'date', width: '10%' } },
    ];
    cases.forEach(testData => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(NewDrawingListGridColumnDefinition);
        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

});
