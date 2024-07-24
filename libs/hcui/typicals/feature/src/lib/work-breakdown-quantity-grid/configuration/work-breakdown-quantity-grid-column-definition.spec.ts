import { TestBed } from '@angular/core/testing';
import { WorkBreakdownQuantityGridColumnDefinition } from './work-breakdown-quantity-grid-column-definition';
import { TranslocoService } from '@ngneat/transloco';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';

describe('WorkBreakdownQuantityGridColumnDefinition', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {
        return <any>'caption';
      },
    };

    const hcuiEstimatesApiStub = {
      estimateWbsTreeList$: EMPTY,
      selectedEstimatePhysicalDrawings$: EMPTY,
    };

    const drawingsApiStub = {
      allActiveDrawings$: EMPTY,
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        WorkBreakdownQuantityGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: HcuiEstimatesApi, useFactory: () => hcuiEstimatesApiStub },
        { provide: DrawingsApi, useFactory: () => drawingsApiStub },
      ],
    });
  });

  describe('configure Work Breakdown Quantity grid columns', () => {
    const cases = [
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          allowSorting: false,
          alignment: 'left',
        },
      },
      {
        propertyName: 'quantity',
        expected: {
          dataField: 'quantity',
          alignment: 'right',
          width: 95,
          allowSorting: false,
          allowEditing: true,
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption';
        };
        const columnDefinitions = TestBed.inject(WorkBreakdownQuantityGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(columnDefinitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  it('ngOnDestroy set isAlive false', () => {
    const definitions = TestBed.inject(WorkBreakdownQuantityGridColumnDefinition);
    expect(definitions.isAlive).toBeTruthy();
    definitions.ngOnDestroy();

    expect(definitions.isAlive).toBeFalsy();
  });

  describe('quantity', () => {
    it('should show the quantity columns ', () => {
      const definitions = TestBed.inject(WorkBreakdownQuantityGridColumnDefinition);

      expect(definitions.quantity.visible).toBeTruthy();
    });
  });
});
