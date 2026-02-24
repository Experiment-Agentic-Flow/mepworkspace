import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NetPriceCellTemplateComponent } from './net-price-template.component';
import { PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxTemplateHost, DxTemplateModule } from 'devextreme-angular';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { signal, provideZoneChangeDetection } from '@angular/core';

class MockDxTemplateHost {
  setTemplate(): void {}
}

describe('NetPriceCellTemplateComponent', () => {
  let component: NetPriceCellTemplateComponent;
  let fixture: ComponentFixture<NetPriceCellTemplateComponent>;
  let translocoService: TranslocoService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DxTemplateModule,
        NetPriceCellTemplateComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {}, 'takeoffSharedUi/en': {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        {
          provide: FeatureFlagsApi,
          useValue: {
            getFlagStatus: jest.fn().mockReturnValue(() => false),
          },
        },
        { provide: DxTemplateHost, useClass: MockDxTemplateHost },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    translocoService = TestBed.inject(TranslocoService);
    fixture = TestBed.createComponent(NetPriceCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });
  describe('showCellNotification', () => {
    [
      {
        column: { dataField: 'netPrice' },
        data: {
          netPrice: 100,
          priceOrigin: PriceOrigin.UserDefined,
        },
      },
      {
        column: { dataField: 'netPrice' },
        data: {
          netPrice: 100,
          priceOrigin: PriceOrigin.UserDiscounted,
        },
      },
    ].forEach((cellInfo) =>
      it('should show user icon notification for user defined or user discounted price', () => {
        translocoService.translate = jest
          .fn()
          .mockReturnValue('')
          .mockImplementation(() => {
            ['takeoffSharedUi.notifications.summaryNetPriceTooltip', undefined, 'en'];
          })
          .mockReturnValue('Net Price set by user');

        const result = component.showCellNotification(cellInfo);

        expect(result).toBeDefined();
        expect(result.iconMode).toBe('image');
        expect(result.iconImageUrl).toBe('./assets/images/user-icon.svg');
        expect(result.tooltip).toBe('Net Price set by user');
        expect(result.visible).toBe(true);
      })
    );

    it('should show supplier icon notification for supplier priced', () => {
      translocoService.translate = jest
        .fn()
        .mockReturnValue('')
        .mockImplementation(() => {
          ['takeoffSharedUi.notifications.supplierPriceTooltip', undefined, 'en'];
        })
        .mockReturnValue('Net Price set by Supplier Pricing');
      const cell = {
        column: { dataField: 'netPrice' },
        data: {
          netPrice: 100,
          priceOrigin: PriceOrigin.SupplierPriced,
        },
      };

      const result = component.showCellNotification(cell);

      expect(result).toBeDefined();
      expect(result.iconMode).toBe('image');
      expect(result.iconImageUrl).toBe('./assets/images/truck.svg');
      expect(result.tooltip).toBe('Net Price set by Supplier Pricing');
      expect(result.visible).toBe(true);
    });

    it('should show missing value notification when netPrice is zero', () => {
      translocoService.translate = jest
        .fn()
        .mockReturnValue('')
        .mockImplementation(() => {
          ['takeoffSharedUi.notifications.missingPriceTooltip', undefined, 'en'];
        })
        .mockReturnValue('Price is missing');
      const cell = {
        column: { dataField: 'netPrice' },
        data: {
          netPrice: 0,
          priceOrigin: PriceOrigin.None,
        },
      };

      const result = component.showCellNotification(cell);

      expect(result).toBeDefined();
      expect(result.visible).toBe(true);
      expect(result.iconMode).toBe('image');
      expect(result.iconImageUrl).toBe('assets/shared/images/priority-amber.svg');
      expect(result.notificationCssClass).toBe('notification amber-notification');
      expect(result.tooltip).toBe('Price is missing');
    });

    it('should not return a missing value notification when netPrice is greater than zero', () => {
      const cell = {
        column: { dataField: 'netPrice' },
        data: {
          netPrice: 50,
          priceOrigin: PriceOrigin.None,
        },
      };

      const result = component.showCellNotification(cell);

      expect(result).toBeUndefined();
    });

    it('should return undefined for non-netPrice columns', () => {
      const cell = {
        column: { dataField: 'otherField' },
        data: {
          otherField: 100,
          priceOrigin: PriceOrigin.UserDefined,
        },
      };

      const result = component.showCellNotification(cell);

      expect(result).toBeUndefined();
    });

    it('should handle missing data gracefully', () => {
      const cell = {
        column: { dataField: 'netPrice' },
        data: {},
      };

      const result = component.showCellNotification(cell);

      expect(result).toBeDefined();
      expect(result.visible).toBe(true);
    });

    it('should handle negative netPrice values', () => {
      const cell = {
        column: { dataField: 'netPrice' },
        data: {
          netPrice: -10,
          priceOrigin: PriceOrigin.UserDefined,
        },
      };

      const result = component.showCellNotification(cell);

      expect(result).toBeDefined();
      expect(result.visible).toBe(true); // Negative value fails > 0 check, so notification is visible
    });
  });

  describe('isCellManuallyChanged', () => {
    it('should return undefined when extensionMethods is not provided', () => {
      const cell = {
        column: { dataField: 'netPrice' },
        data: {},
      };

      const result = component.isCellManuallyChanged(cell);

      expect(result).toBeUndefined();
    });

    it('should call extensionMethods.isCellManuallyChanged when conditions are met', () => {
      const mockIsCellManuallyChanged = jest.fn(() => true);
      component.extensionMethods = {
        isCellManuallyChanged: mockIsCellManuallyChanged,
      };
      component.isGroupingApplied = false;

      const cell = {
        column: { dataField: 'netPrice' },
        data: {},
      };

      const result = component.isCellManuallyChanged(cell);

      expect(mockIsCellManuallyChanged).toHaveBeenCalledWith(cell);
      expect(result).toBe(true);
    });

    it('should return the value from extensionMethods.isCellManuallyChanged', () => {
      component.extensionMethods = {
        isCellManuallyChanged: jest.fn(() => true),
      };

      const cell = {
        column: { dataField: 'discountMultiplier' },
        data: {},
      };

      const result = component.isCellManuallyChanged(cell);

      expect(result).toBe(true);
    });
  });

  describe('getCellTooltip', () => {
    it('should return cell text for non-netPrice columns', () => {
      const cell = {
        column: { dataField: 'otherField' },
        data: {
          otherField: 100,
          priceOrigin: PriceOrigin.UserDefined,
        },
        text: '100',
      };

      const result = component.getCellTooltip(cell);

      expect(result).toBe('100');
    });

    it('should return cell text for netPrice column, isDesignation true, assemblyType Count, but TruEst_Designations_EditPriceLabor FF disabled', () => {
      const cell = {
        column: { dataField: 'netPrice' },
        data: {
          netPrice: 100,
          priceOrigin: PriceOrigin.None,
          isDesignation: true,
          assemblyType: AssemblyType.Count,
        },
        text: '100',
      };

      const result = component.getCellTooltip(cell);

      expect(result).toBe('100');
    });

    it('should return specific tooltip for netPrice column, isDesignation true and assemblyType other than Count', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        return flag === 'TruEst_Designations_EditPriceLabor' ? signal(true) : signal(false);
      });

      translocoService.translate = jest
        .fn()
        .mockReturnValue('')
        .mockImplementation(() => {
          ['takeoffSharedUi.notifications.netPriceReadOnlyTooltip', undefined, 'en'];
        })
        .mockReturnValue('Designation net price editing is only supported for count-based Designations');

      fixture = TestBed.createComponent(NetPriceCellTemplateComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const cell = {
        column: { dataField: 'netPrice' },
        data: {
          netPrice: 100,
          priceOrigin: PriceOrigin.None,
          isDesignation: true,
          assemblyType: AssemblyType.Length,
        },
        text: '100',
      };

      const result = component.getCellTooltip(cell);

      expect(result).toBe('Designation net price editing is only supported for count-based Designations');
    });
  });
});
