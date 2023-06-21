import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { DistributorStockCellTemplateComponent } from './distributor-stock-cell-template.component';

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
        declarations: [DistributorStockCellTemplateComponent]
      }).compileComponents();

      fixture = TestBed.createComponent(DistributorStockCellTemplateComponent);
    })
  );


  describe('getDistributorStockImage', () => {

    [
      {id: '1', imageSource: 'assets/shared/images/tick.svg'},
      {id: '2', imageSource: 'assets/shared/images/close.svg'},
      {id: '3', imageSource: 'assets/shared/images/not-allowed.svg'}
    ].forEach((testCase) => {
      it('should show correct image based on distributor stock', () => {
        const distributorStockImage = fixture.componentInstance.getDistributorStockImage(testCase.id, distributors);
        expect(distributorStockImage).toEqual(testCase.imageSource);
      })
    })

  })
})
