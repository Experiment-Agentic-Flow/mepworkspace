import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { DistributorPriceCellTemplateComponent } from './distributor-price-cell-template.component';

describe('DistributorPriceCellTemplateComponent', () => {
  let fixture: ComponentFixture<DistributorPriceCellTemplateComponent>;
  const distributors: { distributorId: string; distributorPrice: number; uom:string; isPriceExists: boolean }[] = [
    {
      distributorId: '1',
      distributorPrice: 100,
      uom: "10",
      isPriceExists: true,
    },
    {
      distributorId: '2',
      distributorPrice: 100,
      uom: "lt",
      isPriceExists: true,
    },
    {
      distributorId: '3',
      isPriceExists: false,
      uom: null,
      distributorPrice: null,
    },
  ];

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [DistributorPriceCellTemplateComponent],
      }).compileComponents();

      fixture = TestBed.createComponent(DistributorPriceCellTemplateComponent);
    })
  );

  describe('getDistributorPrice', () => {
    it('should show distributor price based on distributor id', () => {
      const distributorPrice = fixture.componentInstance.getDistributorPrice(10, distributors, '1');
      expect(distributorPrice).toEqual(100);
    });

    it('should show distributor price as zero if uom is not valid', () => {
      const distributorPrice = fixture.componentInstance.getDistributorPrice(10, distributors, '2');
      expect(distributorPrice).toEqual(0);
    });

    it('should not show distributor price if price is not exists', () => {
      const distributorPrice = fixture.componentInstance.getDistributorPrice(20, distributors, '3');
      expect(distributorPrice).toBeNull();
    });

    it('should not show distributor price if distributor is not exists', () => {
      const distributorPrice = fixture.componentInstance.getDistributorPrice(30, distributors, '4');
      expect(distributorPrice).toBeNull();
    });
  });
});
