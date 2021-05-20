import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { CustomItemGridColumnDefinition } from './custom-item-grid-column-definition';

describe('CustomItemGridColumnDefinition', () => {
  beforeEach(() => {
    const stateServiceStub = {
      featureEditCustomItems$: of(true),
    }
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        CustomItemGridColumnDefinition,
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      { propertyName: 'catalogNumber', expected: { dataField: 'catalogNumber', alignment: 'left', cssClass: 'editing-class' } },
      { propertyName: 'itemDescription', expected: { dataField: 'itemDescription', alignment: 'left', cssClass: 'editing-class' } },
      { propertyName: 'material', expected: { dataField: 'material', alignment: 'left', cssClass: 'editing-class' } },
      { propertyName: 'itemType', expected: { dataField: 'itemType', alignment: 'left', cssClass: 'editing-class' } },
      { propertyName: 'size', expected: { dataField: 'sizeString', alignment: 'left', cssClass: 'read-only-cell' } },
      { propertyName: 'manufacturer', expected: { dataField: 'manufacturer', alignment: 'left', cssClass: 'editing-class' } },
      { propertyName: 'price', expected: { dataField: 'unitPrice', alignment: 'right', cssClass: 'editing-class' } },
      { propertyName: 'labor', expected: { dataField: 'labor', alignment: 'right', cssClass: 'editing-class' } },
      { propertyName: 'priceLaborUnit', expected: { dataField: 'priceLaborUnit', alignment: 'right', cssClass: 'editing-class' } }
    ];
    cases.forEach(testData => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(CustomItemGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
