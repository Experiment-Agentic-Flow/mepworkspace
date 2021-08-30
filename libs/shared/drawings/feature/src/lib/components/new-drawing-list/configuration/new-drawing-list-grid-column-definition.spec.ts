import { TestBed } from '@angular/core/testing';
import { translate, TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { ScalesService } from '../../../services/scales.service';
import { NewDrawingListGridColumnDefinition } from './new-drawing-list-grid-column-definition';

describe('NewDrawingListGridColumnDefinition', () => 
{
  const scalesServiceStub = {
    scales$: of([]),
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [NewDrawingListGridColumnDefinition,
        { provide: ScalesService, useFactory: () => scalesServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },],
      
      
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      { propertyName: 'thumbnailPath', expected: { dataField: 'thumbnailPath', alignment: 'left', cssClass: 'read-only-cell', width: '20%' } },
      { propertyName: 'name', expected: { dataField: 'name', alignment: 'left', allowSorting: true, cssClass: 'read-only-cell', width: '25%' } },
      { propertyName: 'hasAnnotation', expected: { dataField: 'hasAnnotation', alignment: 'left', cssClass: 'read-only-cell', width: '10%' } },
      { propertyName: 'status', expected: { dataField: 'status', alignment: 'left', cssClass: 'read-only-cell', width: '15%' } },
      { propertyName: 'scale', expected: { dataField: 'scaleId', alignment: 'left', cssClass: 'read-only-cell', width: '15%' } },
      { propertyName: 'uploaded', expected: { dataField: 'createdDate', alignment: 'left', cssClass: 'read-only-cell', dataType: 'date', width: '15%' } },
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
    it('should show customizeText for scale column value', () => {
      const definitions = TestBed.inject(NewDrawingListGridColumnDefinition);
      expect(definitions.scale.customizeText({ value: 'test' })).toEqual('test');
    });
    it('should assign customizeText for scaleId value is null', () => {
      const definitions = TestBed.inject(NewDrawingListGridColumnDefinition);
      const translateService = TestBed.inject(TranslocoService);
      spyOn(translateService, 'translate').and.returnValue("test");
      expect(definitions.scale.customizeText({ value: '' })).toEqual('test');
    });
  });

});
