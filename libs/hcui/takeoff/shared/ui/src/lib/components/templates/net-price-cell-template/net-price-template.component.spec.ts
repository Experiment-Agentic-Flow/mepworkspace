import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NetPriceCellTemplateComponent } from './net-price-template.component';
import { PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxTemplateHost, DxTemplateModule } from 'devextreme-angular';

class MockDxTemplateHost {
  setTemplate(): void {}
}

describe('NetPriceCellTemplateComponent', () => {
  let component: NetPriceCellTemplateComponent;
  let fixture: ComponentFixture<NetPriceCellTemplateComponent>;
  let translocoService: TranslocoService;
  const translations: Record<string, string> = {
    'takeoffSharedUi.notifications.summaryNetPriceTooltip': 'Net Price set by user',
    'takeoffSharedUi.notifications.supplierPriceTooltip': 'Net Price set by Supplier Pricing',
  };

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
      providers: [{ provide: DxTemplateHost, useClass: MockDxTemplateHost }],
    }).compileComponents();
  });

  beforeEach(() => {
    translocoService = TestBed.inject(TranslocoService);
    jest
      .spyOn(translocoService, 'translateObject')
      .mockImplementation((key: string) => translations[key] ?? key);
    fixture = TestBed.createComponent(NetPriceCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });
  describe('showCellNotification', () => {
    it('should show user icon notification for user defined price', () => {
      const cell = {
        column: { dataField: 'netPrice' },
        data: {
          netPrice: 100,
          priceOrigin: PriceOrigin.UserDefined,
        },
      };

      const result = component.showCellNotification(cell);

      expect(result).toBeDefined();
      expect(result.iconMode).toBe('image');
      expect(result.iconImageUrl).toBe('./assets/images/user-icon.svg');
      expect(result.tooltip).toBe('Net Price set by user');
      expect(result.visible).toBe(true);
    });

    it('should show user icon notification for user discounted price', () => {
      const cell = {
        column: { dataField: 'netPrice' },
        data: {
          netPrice: 100,
          priceOrigin: PriceOrigin.UserDiscounted,
        },
      };

      const result = component.showCellNotification(cell);

      expect(result).toBeDefined();
      expect(result.iconMode).toBe('image');
      expect(result.iconImageUrl).toBe('./assets/images/user-icon.svg');
      expect(result.tooltip).toBe('Net Price set by user');
      expect(result.visible).toBe(true);
    });

    it('should show supplier icon notification for supplier priced', () => {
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
      expect(result.notificationCssClass).toContain('amber');
    });

    it('should hide missing value notification when netPrice is greater than zero', () => {
      const cell = {
        column: { dataField: 'netPrice' },
        data: {
          netPrice: 50,
          priceOrigin: PriceOrigin.None,
        },
      };

      const result = component.showCellNotification(cell);

      expect(result).toBeDefined();
      expect(result.visible).toBe(false);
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
      expect(result.visible).toBe(true); // Should show missing value notification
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

    it('should return false when isGroupingApplied is true', () => {
      component.extensionMethods = {
        isCellManuallyChanged: jest.fn(() => true),
      };
      component.isGroupingApplied = true;

      const cell = {
        column: { dataField: 'netPrice' },
        data: {},
      };

      const result = component.isCellManuallyChanged(cell);

      expect(result).toBe(false);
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

    it('should return false when extensionMethods.isCellManuallyChanged returns false', () => {
      component.extensionMethods = {
        isCellManuallyChanged: jest.fn(() => false),
      };
      component.isGroupingApplied = false;

      const cell = {
        column: { dataField: 'netPrice' },
        data: {},
      };

      const result = component.isCellManuallyChanged(cell);

      expect(result).toBe(false);
    });
  });
});
