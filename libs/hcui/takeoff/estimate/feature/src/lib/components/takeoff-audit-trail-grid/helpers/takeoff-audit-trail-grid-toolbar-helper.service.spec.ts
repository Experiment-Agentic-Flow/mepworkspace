import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AssemblyCategory, Catalog } from '@hcworkspace/data-models/estimate-models';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { featureScopeName } from '../../../transloco.scope';
import { TakeoffAuditTrailGridToolbarHelperService } from './takeoff-audit-trail-grid-toolbar-helper.service';

describe('TakeoffAuditTrailGridToolbarHelperService', () => {
  let service: TakeoffAuditTrailGridToolbarHelperService;
  let translocoService: TranslocoService;
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(() => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {},
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [TakeoffAuditTrailGridToolbarHelperService, { provide: FeatureFlagsApi, useValue: featureFlagsApi }],
    });

    service = TestBed.inject(TakeoffAuditTrailGridToolbarHelperService);
    translocoService = TestBed.inject(TranslocoService);
    jest.spyOn(translocoService, 'translate');
  });
  describe('isReplaceButtonDisabled', () => {
    it('should return true when no rows are selected', () => {
      const rows: EstimateLineItem[] = [];

      expect(service.isReplaceButtonDisabled(rows)).toBe(true);
    });

    it('should return true when multiple rows are selected', () => {
      const rows: EstimateLineItem[] = [{ id: '1' } as EstimateLineItem, { id: '2' } as EstimateLineItem];

      expect(service.isReplaceButtonDisabled(rows)).toBe(true);
    });

    it('should return true when a typical is selected', () => {
      const rows: EstimateLineItem[] = [{ id: '1', catalog: Catalog.Typical } as EstimateLineItem];

      expect(service.isReplaceButtonDisabled(rows)).toBe(true);
    });

    it('should return true when a designation is selected', () => {
      const rows: EstimateLineItem[] = [
        { id: '1', assemblyCategory: AssemblyCategory.Designation } as EstimateLineItem,
      ];

      expect(service.isReplaceButtonDisabled(rows)).toBe(true);
    });

    it('should return true when an assembly is selected and TruEst_ReplaceAssembly FF is disabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_ReplaceAssembly') {
          return signal(false);
        } else return signal(false);
      });

      const rows: EstimateLineItem[] = [{ id: '1', isAssembly: true } as EstimateLineItem];

      expect(service.isReplaceButtonDisabled(rows)).toBe(true);
    });

    it('should return false when an assembly is selected and TruEst_ReplaceAssembly FF is enabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_ReplaceAssembly') {
          return signal(true);
        } else return signal(false);
      });

      jest.spyOn(service, 'isReplaceAssemblyEnabled').mockReturnValue(true);

      const rows: EstimateLineItem[] = [{ id: '1', isAssembly: true } as EstimateLineItem];

      expect(service.isReplaceButtonDisabled(rows)).toBe(false);
    });

    it('should return false when a single replaceable item is selected', () => {
      const rows: EstimateLineItem[] = [
        { id: '1', isAssembly: false, catalog: Catalog.TopazComponent } as EstimateLineItem,
      ];

      expect(service.isReplaceButtonDisabled(rows)).toBe(false);
    });
  });

  describe('getReplaceButtonTooltip', () => {
    it('should provide a translated tooltip for the replace button when no rows are selected and TruEst_ReplaceAssembly FF is disabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_ReplaceAssembly') {
          return signal(false);
        } else return signal(false);
      });

      const rows: EstimateLineItem[] = [];

      const result = service.getReplaceButtonTooltip(rows);

      expect(translocoService.translate).toHaveBeenCalledWith(`${featureScopeName}.disabledReplaceButtonTooltip`);
      expect(result).toEqual(`${featureScopeName}.disabledReplaceButtonTooltip`);
    });

    it('should provide a translated tooltip for the replace button when no rows are selected and TruEst_ReplaceAssembly FF is enabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_ReplaceAssembly') {
          return signal(true);
        } else return signal(false);
      });
      jest.spyOn(service, 'isReplaceAssemblyEnabled').mockReturnValue(true);

      const rows: EstimateLineItem[] = [];

      const result = service.getReplaceButtonTooltip(rows);

      expect(translocoService.translate).toHaveBeenCalledWith(
        `${featureScopeName}.disabledReplaceButtonTooltipForReplaceAssemblyFeature`
      );
      expect(result).toEqual(`${featureScopeName}.disabledReplaceButtonTooltipForReplaceAssemblyFeature`);
    });

    it('should provide a translated tooltip for the replace button when multiple rows are selected and TruEst_ReplaceAssembly FF is disabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_ReplaceAssembly') {
          return signal(false);
        } else return signal(false);
      });

      const rows: EstimateLineItem[] = [{ id: '1' } as EstimateLineItem, { id: '2' } as EstimateLineItem];

      const result = service.getReplaceButtonTooltip(rows);

      expect(translocoService.translate).toHaveBeenCalledWith(`${featureScopeName}.disabledReplaceButtonTooltip`);
      expect(result).toEqual(`${featureScopeName}.disabledReplaceButtonTooltip`);
    });

    it('should provide a translated tooltip for the replace button when multiple rows are selected and TruEst_ReplaceAssembly FF is enabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_ReplaceAssembly') {
          return signal(true);
        } else return signal(false);
      });

      jest.spyOn(service, 'isReplaceAssemblyEnabled').mockReturnValue(true);

      const rows: EstimateLineItem[] = [{ id: '1' } as EstimateLineItem, { id: '2' } as EstimateLineItem];

      const result = service.getReplaceButtonTooltip(rows);
      expect(translocoService.translate).toHaveBeenCalledWith(
        `${featureScopeName}.disabledReplaceButtonTooltipForReplaceAssemblyFeature`
      );
      expect(result).toEqual(`${featureScopeName}.disabledReplaceButtonTooltipForReplaceAssemblyFeature`);
    });

    it('should provide a translated tooltip when a typical is selected', () => {
      const rows: EstimateLineItem[] = [{ id: '1', catalog: Catalog.Typical } as EstimateLineItem];

      const result = service.getReplaceButtonTooltip(rows);

      expect(translocoService.translate).toHaveBeenCalledWith(`${featureScopeName}.disabledReplaceTypicalTooltip`);
      expect(result).toEqual(`${featureScopeName}.disabledReplaceTypicalTooltip`);
    });

    it('should provide a translated tooltip when a designation is selected', () => {
      const rows: EstimateLineItem[] = [
        { id: '1', assemblyCategory: AssemblyCategory.Designation } as EstimateLineItem,
      ];

      const result = service.getReplaceButtonTooltip(rows);

      expect(translocoService.translate).toHaveBeenCalledWith(`${featureScopeName}.disabledReplaceDesignationTooltip`);
      expect(result).toEqual(`${featureScopeName}.disabledReplaceDesignationTooltip`);
    });

    it('should provide a translated tooltip when an assembly is selected and TruEst_ReplaceAssembly FF is disabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_ReplaceAssembly') {
          return signal(false);
        } else return signal(false);
      });

      const rows: EstimateLineItem[] = [{ id: '1', isAssembly: true } as EstimateLineItem];

      const result = service.getReplaceButtonTooltip(rows);

      expect(translocoService.translate).toHaveBeenCalledWith(`${featureScopeName}.disabledReplaceAssemblyTooltip`);
      expect(result).toEqual(`${featureScopeName}.disabledReplaceAssemblyTooltip`);
    });

    it('should provide a translated tooltip when an assembly is selected and TruEst_ReplaceAssembly FF is enabled', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_ReplaceAssembly') {
          return signal(true);
        } else return signal(false);
      });
      jest.spyOn(service, 'isReplaceAssemblyEnabled').mockReturnValue(true);

      const rows: EstimateLineItem[] = [{ id: '1', isAssembly: true } as EstimateLineItem];

      const result = service.getReplaceButtonTooltip(rows);

      expect(translocoService.translate).toHaveBeenCalledWith(
        `${featureScopeName}.enabledReplaceAssemblyButtonTooltip`
      );
      expect(result).toEqual(`${featureScopeName}.enabledReplaceAssemblyButtonTooltip`);
    });

    it('should provide a translated tooltip when a replaceable item is selected', () => {
      const rows: EstimateLineItem[] = [
        { id: '1', isAssembly: false, catalog: Catalog.TopazComponent } as EstimateLineItem,
      ];

      const result = service.getReplaceButtonTooltip(rows);

      expect(translocoService.translate).toHaveBeenCalledWith(`${featureScopeName}.enabledReplaceItemButtonTooltip`);
      expect(result).toEqual(`${featureScopeName}.enabledReplaceItemButtonTooltip`);
    });
  });

  describe('isEditButtonDisabled', () => {
    it('should return true when no rows are selected', () => {
      // Arrange
      const rows: EstimateLineItem[] = [];

      // Act
      const result = service.isEditButtonDisabled(rows);

      // Assert
      expect(result).toEqual(true);
    });

    it('should return true when multiple rows are selected', () => {
      // Arrange
      const rows: EstimateLineItem[] = [{ id: '1' } as EstimateLineItem, { id: '2' } as EstimateLineItem];

      // Act
      const result = service.isEditButtonDisabled(rows);

      // Assert
      expect(result).toEqual(true);
    });

    it('should return false when a typical is selected', () => {
      // Arrange
      const rows: EstimateLineItem[] = [{ id: '1', catalog: Catalog.Typical } as EstimateLineItem];

      // Act
      const result = service.isEditButtonDisabled(rows);

      // Assert
      expect(result).toEqual(false);
    });

    it('should return false when an assembly is selected', () => {
      // Arrange
      const rows: EstimateLineItem[] = [{ id: '1', isAssembly: true } as EstimateLineItem];

      // Act
      const result = service.isEditButtonDisabled(rows);

      // Assert
      expect(result).toEqual(false);
    });

    it('should return true when a non-assembly, non-typical item is selected', () => {
      // Arrange
      const rows: EstimateLineItem[] = [
        { id: '1', isAssembly: false, catalog: Catalog.TopazComponent } as EstimateLineItem,
      ];

      // Act
      const result = service.isEditButtonDisabled(rows);

      // Assert
      expect(result).toEqual(true);
    });
  });

  describe('getEditButtonTooltip', () => {
    const isTypicalsEnabled = true;
    const isDesignationsEnabled = true;

    it('should provide a translated tooltip for editing a typical', () => {
      // Arrange
      const rows: EstimateLineItem[] = [{ id: '1', catalog: Catalog.Typical } as EstimateLineItem];

      // Act
      const result = service.getEditButtonTooltip(rows, isTypicalsEnabled, isDesignationsEnabled);

      // Assert
      expect(translocoService.translate).toHaveBeenCalledWith(`${featureScopeName}.editTypicalButtonTooltip`);
      expect(result).toEqual(`${featureScopeName}.editTypicalButtonTooltip`);
    });

    it('should provide a translated tooltip for editing a designation', () => {
      // Arrange
      const rows: EstimateLineItem[] = [
        { id: '1', isAssembly: true, assemblyCategory: AssemblyCategory.Designation } as EstimateLineItem,
      ];

      // Act
      const result = service.getEditButtonTooltip(rows, isTypicalsEnabled, isDesignationsEnabled);

      // Assert
      expect(translocoService.translate).toHaveBeenCalledWith(`${featureScopeName}.editDesignationButtonTooltip`);
      expect(result).toEqual(`${featureScopeName}.editDesignationButtonTooltip`);
    });

    it('should provide a translated tooltip for editing an assembly', () => {
      // Arrange
      const rows: EstimateLineItem[] = [{ id: '1', isAssembly: true } as EstimateLineItem];

      // Act
      const result = service.getEditButtonTooltip(rows, isTypicalsEnabled, isDesignationsEnabled);

      // Assert
      expect(translocoService.translate).toHaveBeenCalledWith(`${featureScopeName}.editAssemblyButtonTooltip`);
      expect(result).toEqual(`${featureScopeName}.editAssemblyButtonTooltip`);
    });

    it('should provide a translated tooltip when no rows are selected and both typicals and designations are enabled', () => {
      // Arrange
      const rows: EstimateLineItem[] = [];

      // Act
      const result = service.getEditButtonTooltip(rows, isTypicalsEnabled, isDesignationsEnabled);

      // Assert
      expect(translocoService.translate).toHaveBeenCalledWith(
        `${featureScopeName}.disabledEditAssemblyDesignationOrTypicalButtonTooltip`
      );
      expect(result).toEqual(`${featureScopeName}.disabledEditAssemblyDesignationOrTypicalButtonTooltip`);
    });

    it('should provide a translated tooltip when no rows are selected and only typicals are enabled', () => {
      // Arrange
      const rows: EstimateLineItem[] = [];
      const typicalsEnabled = true;
      const designationsEnabled = false;

      // Act
      const result = service.getEditButtonTooltip(rows, typicalsEnabled, designationsEnabled);

      // Assert
      expect(translocoService.translate).toHaveBeenCalledWith(
        `${featureScopeName}.disabledEditAssemblyOrTypicalButtonTooltip`
      );
      expect(result).toEqual(`${featureScopeName}.disabledEditAssemblyOrTypicalButtonTooltip`);
    });

    it('should provide a translated tooltip when no rows are selected and only designations are enabled', () => {
      // Arrange
      const rows: EstimateLineItem[] = [];
      const typicalsEnabled = false;
      const designationsEnabled = true;

      // Act
      const result = service.getEditButtonTooltip(rows, typicalsEnabled, designationsEnabled);

      // Assert
      expect(translocoService.translate).toHaveBeenCalledWith(
        `${featureScopeName}.disabledEditAssemblyOrDesignationButtonTooltip`
      );
      expect(result).toEqual(`${featureScopeName}.disabledEditAssemblyOrDesignationButtonTooltip`);
    });

    it('should provide a translated tooltip when no rows are selected and neither typicals nor designations are enabled', () => {
      // Arrange
      const rows: EstimateLineItem[] = [];
      const typicalsEnabled = false;
      const designationsEnabled = false;

      // Act
      const result = service.getEditButtonTooltip(rows, typicalsEnabled, designationsEnabled);

      // Assert
      expect(translocoService.translate).toHaveBeenCalledWith(`${featureScopeName}.disabledEditAssemblyButtonTooltip`);
      expect(result).toEqual(`${featureScopeName}.disabledEditAssemblyButtonTooltip`);
    });
  });

  describe('allowDuplicate', () => {
    it('should return "DissableDuplicateButton" when no rows are selected', () => {
      // Arrange
      const rows: EstimateLineItem[] = [];

      // Act
      const result = service.allowDuplicate(rows);

      // Assert
      expect(result).toEqual('DissableDuplicateButton');
    });

    it('should return "InvalidSelectionForDuplicate" when selection contains a typical', () => {
      // Arrange
      const rows: EstimateLineItem[] = [
        { id: '1', catalog: Catalog.Custom } as EstimateLineItem,
        { id: '2', catalog: Catalog.Typical } as EstimateLineItem,
      ];

      // Act
      const result = service.allowDuplicate(rows);

      // Assert
      expect(result).toEqual('InvalidSelectionForDuplicate');
    });

    it('should return "InvalidSelectionForDuplicate" when all selected items are typicals', () => {
      // Arrange
      const rows: EstimateLineItem[] = [
        { id: '1', catalog: Catalog.Typical } as EstimateLineItem,
        { id: '2', catalog: Catalog.Typical } as EstimateLineItem,
      ];

      // Act
      const result = service.allowDuplicate(rows);

      // Assert
      expect(result).toEqual('InvalidSelectionForDuplicate');
    });

    it('should return "ValidSelectionForDuplicate" when a single non-typical item is selected', () => {
      // Arrange
      const rows: EstimateLineItem[] = [{ id: '1', catalog: Catalog.Custom } as EstimateLineItem];

      // Act
      const result = service.allowDuplicate(rows);

      // Assert
      expect(result).toEqual('ValidSelectionForDuplicate');
    });

    it('should return "ValidSelectionForDuplicate" when multiple non-typical items are selected', () => {
      // Arrange
      const rows: EstimateLineItem[] = [
        { id: '1', catalog: Catalog.Custom } as EstimateLineItem,
        { id: '2', catalog: Catalog.Assemblies } as EstimateLineItem,
        { id: '3', catalog: Catalog.TopazComponent } as EstimateLineItem,
      ];

      // Act
      const result = service.allowDuplicate(rows);

      // Assert
      expect(result).toEqual('ValidSelectionForDuplicate');
    });
  });

  describe('allowChangeWorkBreakdown', () => {
    it('should return "DissableChangeWorkBreakdownButton" when no rows are selected', () => {
      // Arrange
      const rows: EstimateLineItem[] = [];

      // Act
      const result = service.allowChangeWorkBreakdown(rows);

      // Assert
      expect(result).toEqual('DissableChangeWorkBreakdownButton');
    });

    it('should return "InvalidSelectionForChangeWorkBreakdown" when selection contains a typical', () => {
      // Arrange
      const rows: EstimateLineItem[] = [
        { id: '1', catalog: Catalog.Custom } as EstimateLineItem,
        { id: '2', catalog: Catalog.Typical } as EstimateLineItem,
      ];

      // Act
      const result = service.allowChangeWorkBreakdown(rows);

      // Assert
      expect(result).toEqual('InvalidSelectionForChangeWorkBreakdown');
    });

    it('should return "InvalidSelectionForChangeWorkBreakdown" when all selected items are typicals', () => {
      // Arrange
      const rows: EstimateLineItem[] = [
        { id: '1', catalog: Catalog.Typical } as EstimateLineItem,
        { id: '2', catalog: Catalog.Typical } as EstimateLineItem,
      ];

      // Act
      const result = service.allowChangeWorkBreakdown(rows);

      // Assert
      expect(result).toEqual('InvalidSelectionForChangeWorkBreakdown');
    });

    it('should return "ValidSelectionForChangeWorkBreakdown" when a single non-typical item is selected', () => {
      // Arrange
      const rows: EstimateLineItem[] = [{ id: '1', catalog: Catalog.Custom } as EstimateLineItem];

      // Act
      const result = service.allowChangeWorkBreakdown(rows);

      // Assert
      expect(result).toEqual('ValidSelectionForChangeWorkBreakdown');
    });

    it('should return "ValidSelectionForChangeWorkBreakdown" when multiple non-typical items are selected', () => {
      // Arrange
      const rows: EstimateLineItem[] = [
        { id: '1', catalog: Catalog.Custom } as EstimateLineItem,
        { id: '2', catalog: Catalog.Assemblies } as EstimateLineItem,
        { id: '3', catalog: Catalog.TopazComponent } as EstimateLineItem,
      ];

      // Act
      const result = service.allowChangeWorkBreakdown(rows);

      // Assert
      expect(result).toEqual('ValidSelectionForChangeWorkBreakdown');
    });
  });
});
