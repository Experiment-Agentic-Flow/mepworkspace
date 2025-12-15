import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LaborCellTemplateComponent } from './labor-cell-template.component';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxTemplateHost, DxTemplateModule } from 'devextreme-angular';

class MockDxTemplateHost {
  setTemplate(): void {}
}

describe('LaborCellTemplateComponent', () => {
  let component: LaborCellTemplateComponent;
  let fixture: ComponentFixture<LaborCellTemplateComponent>;
  let translocoService: TranslocoService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DxTemplateModule,
        LaborCellTemplateComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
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
    fixture = TestBed.createComponent(LaborCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('showCellNotification', () => {
    it('should show user icon notification when labor is manually changed', () => {
      const cell = {
        column: { dataField: 'labor' },
        data: {
          labor: 8,
          laborManuallyChanged: true,
        },
      };
      translocoService.translate = jest
        .fn()
        .mockReturnValue('')
        .mockImplementation(() => {
          ['takeoffSharedUi.notifications.summaryUserLaborTooltip', undefined, 'en'];
        })
        .mockReturnValue('Labor set by user');

      const result = component.showCellNotification(cell);

      expect(result).toBeDefined();
      expect(result.iconMode).toBe('image');
      expect(result.iconImageUrl).toBe('./assets/images/user-icon.svg');
      expect(result.tooltip).toBe('Labor set by user');
      expect(result.visible).toBe(true);
    });

    it('should return undefined when row is a designation item', () => {
      const cell = {
        column: { dataField: 'labor' },
        data: {
          labor: 12,
          isDesignation: true,
        },
      };

      const result = component.showCellNotification(cell);

      expect(result).toBeUndefined();
    });

    it('should show missing value notification when labor is zero', () => {
      const cell = {
        column: { dataField: 'labor' },
        data: {
          labor: 0,
        },
      };

      const result = component.showCellNotification(cell);

      expect(result).toBeDefined();
      expect(result.visible).toBe(true);
      expect(result.iconMode).toBe('image');
      expect(result.iconImageUrl).toBe('assets/shared/images/priority-amber.svg');
      expect(result.notificationCssClass).toContain('amber');
    });

    it('should hide missing value notification when labor is greater than zero and not manually changed', () => {
      const cell = {
        column: { dataField: 'labor' },
        data: {
          labor: 15,
          laborManuallyChanged: false,
        },
      };

      const result = component.showCellNotification(cell);

      expect(result).toBeDefined();
      expect(result.visible).toBe(false);
    });

    it('should return undefined for non-labor columns', () => {
      const cell = {
        column: { dataField: 'otherField' },
        data: {
          otherField: 10,
          laborManuallyChanged: true,
        },
      };

      const result = component.showCellNotification(cell);

      expect(result).toBeUndefined();
    });

    it('should handle missing data gracefully', () => {
      const cell = {
        column: { dataField: 'labor' },
        data: {},
      };

      const result = component.showCellNotification(cell);

      expect(result).toBeDefined();
      expect(result.visible).toBe(true);
    });

    it('should treat negative labor values as missing value notifications', () => {
      const cell = {
        column: { dataField: 'labor' },
        data: {
          labor: -5,
        },
      };

      const result = component.showCellNotification(cell);

      expect(result).toBeDefined();
      expect(result.visible).toBe(true);
    });
  });

  describe('isCellManuallyChanged', () => {
    it('should return undefined when extensionMethods is not provided', () => {
      const cell = {
        column: { dataField: 'labor' },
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
        column: { dataField: 'labor' },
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
        column: { dataField: 'labor' },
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
        column: { dataField: 'labor' },
        data: {},
      };

      const result = component.isCellManuallyChanged(cell);

      expect(result).toBe(false);
    });
  });
});
