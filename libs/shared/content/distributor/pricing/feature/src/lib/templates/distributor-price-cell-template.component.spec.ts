import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DistributorPriceCellTemplateComponent } from './distributor-price-cell-template.component';

describe('DistributorPriceCellTemplateComponent', () => {
  let fixture: ComponentFixture<DistributorPriceCellTemplateComponent>;
  const distributors: {
    distributorId: string;
    distributorPrice: number;
    uom: string;
    isPriceExists: boolean;
    distributorTotalPrice: number;
    isSelected: boolean;
  }[] = [
    {
      distributorId: '1',
      distributorPrice: 100,
      uom: '10',
      isPriceExists: true,
      distributorTotalPrice: 10,
      isSelected: true,
    },
    {
      distributorId: '2',
      distributorPrice: 100,
      uom: 'lt',
      isPriceExists: true,
      distributorTotalPrice: 10,
      isSelected: false,
    },
    {
      distributorId: '3',
      isPriceExists: false,
      uom: null,
      distributorPrice: null,
      distributorTotalPrice: 0,
      isSelected: false,
    },
  ];

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [DistributorPriceCellTemplateComponent],
        providers: [
          provideZoneChangeDetection()
        ]
      }).compileComponents();

      fixture = TestBed.createComponent(DistributorPriceCellTemplateComponent);
    })
  );

  describe('getDistributorPrice', () => {
    it('should show distributor price based on distributor id', () => {
      const distributorPrice = fixture.componentInstance.getDistributorPrice('1', distributors);
      expect(distributorPrice).toEqual(10);
    });

    it('should not show distributor price if price is not exists', () => {
      const distributorPrice = fixture.componentInstance.getDistributorPrice('3', distributors);
      expect(distributorPrice).toBeNull();
    });

    it('should not show distributor price if distributor is not exists', () => {
      const distributorPrice = fixture.componentInstance.getDistributorPrice('4', distributors);
      expect(distributorPrice).toBeNull();
    });
  });

  describe('getDistributorIsClickableAndSelected', () => {
    it('should set cell clickable and selected if price exists and selected', () => {
      const distributorPrice = fixture.componentInstance.getDistributorIsClickableAndSelected('1', distributors);
      expect(distributorPrice).toEqual('clickable selected');
    });

    it('should set clickable and selected if price exists and not selected', () => {
      const distributorPrice = fixture.componentInstance.getDistributorIsClickableAndSelected('2', distributors);
      expect(distributorPrice).toEqual('clickable');
    });

    it('should not set it clickable or selected if price not exists and not selected', () => {
      const distributorPrice = fixture.componentInstance.getDistributorIsClickableAndSelected('4', distributors);
      expect(distributorPrice).toEqual('');
    });
  });
})
