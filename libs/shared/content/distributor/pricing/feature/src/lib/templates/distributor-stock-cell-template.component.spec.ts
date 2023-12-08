import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { DistributorStockCellTemplateComponent } from './distributor-stock-cell-template.component';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('DistributorStockPriceCellTemplateComponent', () => {
  let fixture: ComponentFixture<DistributorStockCellTemplateComponent>;

  const distributors: {
    distributorId: string;
    supplierQuantity: number
  }[] = [
      {
        distributorId: '1',
        supplierQuantity: 100
      },
      {
        distributorId: '2',
        supplierQuantity: 0
      },
      {
        distributorId: '3',
        supplierQuantity: null
      },
    ];


  beforeEach(
    waitForAsync(() => {

      TestBed.configureTestingModule({
        imports: [
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
              defaultLang: 'en',
            }
          }),
          TranslocoLocaleModule,
        ],
        declarations: [DistributorStockCellTemplateComponent],
      }).compileComponents();

      fixture = TestBed.createComponent(DistributorStockCellTemplateComponent);
    })
  );


  describe('getDistributorStockImage', () => {

    [
      { id: '1', imageSource: 'assets/shared/images/tick.svg' },
      { id: '2', imageSource: 'assets/shared/images/close.svg' },
      { id: '3', imageSource: 'assets/shared/images/not-allowed.svg' }
    ].forEach((testCase) => {
      it('should show correct image based on distributor stock', () => {
        const distributorStockImage = fixture.componentInstance.getDistributorStockImage(testCase.id, distributors);
        expect(distributorStockImage).toEqual(testCase.imageSource);
      })
    })

  })

  describe('getDistributorStockName', () => {

    [
      { id: '1', name: 'Item stock > 0' },
      { id: '2', name: 'Item not in stock' },
      { id: '3', name: 'Distributor not participating in stock quantity' }
    ].forEach((testCase) => {
      it('should show correct name based on distributor stock', () => {
        const translocoService = TestBed.inject(TranslocoService);

        spyOn(translocoService, 'translate').and.returnValues(testCase.name);

        const fixture = TestBed.createComponent(DistributorStockCellTemplateComponent);
        const distributorStockName = fixture.componentInstance.getDistributorStockName(testCase.id, distributors);
        expect(distributorStockName).toEqual(testCase.name);
      })
    })
  });

  describe('getDistributorStockId', () => {

    [
      { id: '1', stockId: 'itemStock' },
      { id: '2', stockId: 'itemNotInStock' },
      { id: '3', stockId: 'distributorNotParticipating' }
    ].forEach((testCase) => {
      it('should show correct id based on distributor stock', () => {
        const fixture = TestBed.createComponent(DistributorStockCellTemplateComponent);
        const distributorStockImage = fixture.componentInstance.getDistributorStockId(testCase.id, distributors);
        expect(distributorStockImage).toEqual(testCase.stockId);
      })
    })
  });
})