import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { LaborCellTemplateComponent } from './labor-cell-template.component';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxTemplateHost, DxTemplateModule } from 'devextreme-angular';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { signal } from '@angular/core';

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
    fixture = TestBed.createComponent(LaborCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('getCellTooltip', () => {
    it('should return cell text for non-labor columns', () => {
      const cell = {
        column: { dataField: 'otherField' },
        data: {
          otherField: 100,
        },
        text: '100',
      };

      const result = component.getCellTooltip(cell);

      expect(result).toBe('100');
    });

    it('should return cell text for labor column, isDesignation true, assemblyType Count, but TruEst_Designations_EditPriceLabor FF disabled', () => {
      const cell = {
        column: { dataField: 'labor' },
        data: {
          labor: 100,
          isDesignation: true,
          assemblyType: AssemblyType.Count,
        },
        text: '100',
      };

      const result = component.getCellTooltip(cell);

      expect(result).toBe('100');
    });

    it('should return specific tooltip for labor column, isDesignation true and assemblyType other than Count', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        return flag === 'TruEst_Designations_EditPriceLabor' ? signal(true) : signal(false);
      });

      translocoService.translate = jest
        .fn()
        .mockReturnValue('')
        .mockImplementation(() => {
          ['takeoffSharedUi.notifications.laborReadOnlyTooltip', undefined, 'en'];
        })
        .mockReturnValue('Designation labor editing is only supported for count-based Designations');

      fixture = TestBed.createComponent(LaborCellTemplateComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const cell = {
        column: { dataField: 'labor' },
        data: {
          labor: 100,
          isDesignation: true,
          assemblyType: AssemblyType.Length,
        },
        text: '100',
      };

      const result = component.getCellTooltip(cell);

      expect(result).toBe('Designation labor editing is only supported for count-based Designations');
    });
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

    it('should return undefined when row is a designation item having assemblyType other than Count', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        return flag === 'TruEst_Designations_EditPriceLabor' ? signal(true) : signal(false);
      });

      fixture = TestBed.createComponent(LaborCellTemplateComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const cell = {
        column: { dataField: 'labor' },
        data: {
          labor: 12,
          isDesignation: true,
          assemblyType: AssemblyType.Length,
        },
      };

      const result = component.showCellNotification(cell);

      expect(result).toBeUndefined();
    });

    it('should return undefined when row is a designation item having assemblyType Count, but TruEst_Designations_EditPriceLabor FF is disabled', () => {
      const cell = {
        column: { dataField: 'labor' },
        data: {
          labor: 12,
          isDesignation: true,
          assemblyType: AssemblyType.Count,
        },
      };

      const result = component.showCellNotification(cell);

      expect(result).toBeUndefined();
    });

    it('should show missing value notification when labor is zero', () => {
      translocoService.translate = jest
        .fn()
        .mockReturnValue('')
        .mockImplementation(() => {
          ['takeoffSharedUi.notifications.missingLaborTooltip', undefined, 'en'];
        })
        .mockReturnValue('Labor is missing');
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
      expect(result.notificationCssClass).toBe('notification amber-notification');
      expect(result.tooltip).toBe('Labor is missing');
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
});
