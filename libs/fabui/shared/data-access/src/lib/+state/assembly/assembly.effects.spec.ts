/**
 * Assembly Effects Unit Tests
 *
 * Tests all effects in assembly.effects.ts including:
 * - Loading assembly data
 * - Generating previews
 * - Creating/updating/deleting assemblies
 * - Managing work packages
 */

import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import {
  AssemblyPreview,
  AssemblyStatusType,
  AssemblySuggestion,
  DomainType,
  IFabItem,
} from '../../models/assembly.model';
import { AssemblyCreationService } from '../../services/assembly/assembly-creation.service';
import { ViewerIntegrationService } from '../../services/assembly/viewer-integration.service';
import * as AssemblyActions from './assembly.actions';
import { AssemblyEffects } from './assembly.effects';

describe('AssemblyEffects', () => {
  let actions$: Observable<any>;
  let effects: AssemblyEffects;
  let assemblyCreationService: jest.Mocked<AssemblyCreationService>;
  let viewerIntegrationService: jest.Mocked<ViewerIntegrationService>;

  const mockAssemblyItem: IFabItem = {
    fabItemType: 'assembly',
    id: 'assembly-1',
    name: 'Test Assembly',
    domain: DomainType.Duct,
    itemIds: ['elem-1', 'elem-2'],
  };

  const mockWorkPackageItem: IFabItem = {
    fabItemType: 'wp',
    id: 'wp-1',
    name: 'Test Work Package',
    domain: DomainType.Duct,
    itemIds: ['assembly-1'],
  };

  beforeEach(() => {
    const assemblyCreationServiceMock = {
      generatePreview: jest.fn(),
      createAssembly: jest.fn(),
      generateSuggestions: jest.fn(),
      generateSequentialName: jest.fn(),
      generateAssemblyName: jest.fn(),
    };

    const viewerIntegrationServiceMock = {
      loadAssembliesFromModel: jest.fn(),
      loadWorkPackagesFromModel: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        AssemblyEffects,
        provideMockActions(() => actions$),
        {
          provide: AssemblyCreationService,
          useValue: assemblyCreationServiceMock,
        },
        {
          provide: ViewerIntegrationService,
          useValue: viewerIntegrationServiceMock,
        },
      ],
    });

    effects = TestBed.inject(AssemblyEffects);
    assemblyCreationService = TestBed.inject(AssemblyCreationService) as jest.Mocked<AssemblyCreationService>;
    viewerIntegrationService = TestBed.inject(ViewerIntegrationService) as jest.Mocked<ViewerIntegrationService>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  // ============================================
  // LOAD ASSEMBLY DATA
  // ============================================

  describe('loadAssemblyData$', () => {
    it('should dispatch loadAssemblyDataSuccess when assemblies are loaded successfully', (done) => {
      const modelId = 'model-123';
      const items: IFabItem[] = [mockAssemblyItem];

      viewerIntegrationService.loadAssembliesFromModel.mockResolvedValue(items);

      actions$ = of(AssemblyActions.loadAssemblyData({ modelId }));

      effects.loadAssemblyData$.subscribe((action) => {
        expect(action).toEqual(AssemblyActions.loadAssemblyDataSuccess({ modelId, items }));
        expect(viewerIntegrationService.loadAssembliesFromModel).toHaveBeenCalledWith(modelId);
        done();
      });
    });

    it('should dispatch loadAssemblyDataSuccess with empty array on error', (done) => {
      const modelId = 'model-123';
      const error = new Error('Failed to load');

      viewerIntegrationService.loadAssembliesFromModel.mockRejectedValue(error);

      actions$ = of(AssemblyActions.loadAssemblyData({ modelId }));

      effects.loadAssemblyData$.subscribe((action) => {
        expect(action).toEqual(AssemblyActions.loadAssemblyDataSuccess({ modelId, items: [] }));
        done();
      });
    });
  });

  // ============================================
  // LOAD WORK PACKAGE DATA
  // ============================================

  describe('loadWorkPackageData$', () => {
    it('should dispatch loadWorkPackageDataSuccess when work packages are loaded successfully', (done) => {
      const modelId = 'model-123';
      const items: IFabItem[] = [mockWorkPackageItem];

      viewerIntegrationService.loadWorkPackagesFromModel.mockResolvedValue(items);

      actions$ = of(AssemblyActions.loadWorkPackageData({ modelId }));

      effects.loadWorkPackageData$.subscribe((action) => {
        expect(action).toEqual(AssemblyActions.loadWorkPackageDataSuccess({ modelId, items }));
        expect(viewerIntegrationService.loadWorkPackagesFromModel).toHaveBeenCalledWith(modelId);
        done();
      });
    });

    it('should dispatch loadWorkPackageDataSuccess with empty array on error', (done) => {
      const modelId = 'model-123';
      const error = new Error('Failed to load');

      viewerIntegrationService.loadWorkPackagesFromModel.mockRejectedValue(error);

      actions$ = of(AssemblyActions.loadWorkPackageData({ modelId }));

      effects.loadWorkPackageData$.subscribe((action) => {
        expect(action).toEqual(AssemblyActions.loadWorkPackageDataSuccess({ modelId, items: [] }));
        done();
      });
    });
  });

  // ============================================
  // GENERATE ASSEMBLY PREVIEW
  // ============================================

  describe('generateAssemblyPreview$', () => {
    it('should dispatch generateAssemblyPreviewSuccess when preview is generated', (done) => {
      const elementIds = ['elem-1', 'elem-2'];
      const modelId = 'model-123';
      const domain = DomainType.Duct;
      const mockPreview: AssemblyPreview = {
        elementIds,
        elementCount: 2,
        estimatedWeight: 100,
        dimensions: { min: { x: 0, y: 0, z: 0 }, max: { x: 100, y: 100, z: 100 } },
        suggestedName: 'Assembly-001',
        parts: [],
      };

      assemblyCreationService.generatePreview.mockReturnValue(mockPreview);

      actions$ = of(AssemblyActions.generateAssemblyPreview({ elementIds, modelId, domain }));

      effects.generateAssemblyPreview$.subscribe((action) => {
        expect(action).toEqual(AssemblyActions.generateAssemblyPreviewSuccess({ preview: mockPreview }));
        expect(assemblyCreationService.generatePreview).toHaveBeenCalledWith(expect.any(Array), domain);
        done();
      });
    });

    it('should dispatch generateAssemblyPreviewFailure on error', (done) => {
      const elementIds = ['elem-1'];
      const modelId = 'model-123';
      const domain = DomainType.Duct;

      assemblyCreationService.generatePreview.mockImplementation(() => {
        throw new Error('Preview generation failed');
      });

      actions$ = of(AssemblyActions.generateAssemblyPreview({ elementIds, modelId, domain }));

      effects.generateAssemblyPreview$.subscribe((action) => {
        expect(action).toEqual(
          AssemblyActions.generateAssemblyPreviewFailure({
            error: 'Preview generation failed',
          })
        );
        done();
      });
    });
  });

  // ============================================
  // CREATE ASSEMBLY
  // ============================================

  describe('createAssembly$', () => {
    it('should dispatch createAssemblySuccess when assembly is created successfully', (done) => {
      const request = {
        elementIds: ['elem-1', 'elem-2'],
        modelId: 'model-123',
        domain: DomainType.Duct,
        name: 'Test Assembly',
        path: '/root',
      };

      const mockResult = {
        success: true,
        assemblyId: 'assembly-123',
        assembly: mockAssemblyItem,
      };

      assemblyCreationService.createAssembly.mockReturnValue(mockResult);

      actions$ = of(AssemblyActions.createAssembly({ request }));

      effects.createAssembly$.subscribe((action) => {
        expect(action).toEqual(AssemblyActions.createAssemblySuccess({ result: mockResult }));
        expect(assemblyCreationService.createAssembly).toHaveBeenCalledWith(request, [], expect.any(Array));
        done();
      });
    });

    it('should dispatch createAssemblyFailure when creation fails', (done) => {
      const request = {
        elementIds: ['elem-1'],
        modelId: 'model-123',
        domain: DomainType.Duct,
        name: 'Test',
        path: '/root',
      };

      const mockResult = {
        success: false,
        error: 'Validation failed',
      };

      assemblyCreationService.createAssembly.mockReturnValue(mockResult);

      actions$ = of(AssemblyActions.createAssembly({ request }));

      effects.createAssembly$.subscribe((action) => {
        expect(action).toEqual(AssemblyActions.createAssemblyFailure({ error: 'Validation failed' }));
        done();
      });
    });

    it('should dispatch createAssemblyFailure on exception', (done) => {
      const request = {
        elementIds: ['elem-1'],
        modelId: 'model-123',
        domain: DomainType.Duct,
        name: 'Test',
        path: '/root',
      };

      assemblyCreationService.createAssembly.mockImplementation(() => {
        throw new Error('Unexpected error');
      });

      actions$ = of(AssemblyActions.createAssembly({ request }));

      effects.createAssembly$.subscribe((action) => {
        expect(action).toEqual(AssemblyActions.createAssemblyFailure({ error: 'Unexpected error' }));
        done();
      });
    });
  });

  // ============================================
  // UPDATE ASSEMBLY
  // ============================================

  describe('updateAssembly$', () => {
    it('should dispatch updateAssemblySuccess when assembly is updated', (done) => {
      const request = {
        assemblyId: 'assembly-1',
        name: 'Updated Name',
        elementIds: ['elem-1', 'elem-2'],
      };

      actions$ = of(AssemblyActions.updateAssembly({ request }));

      effects.updateAssembly$.subscribe((action) => {
        expect(action.type).toBe(AssemblyActions.updateAssemblySuccess.type);
        if (action.type === AssemblyActions.updateAssemblySuccess.type) {
          expect(action.assembly).toBeDefined();
          expect(action.assembly.id).toBe(request.assemblyId);
          expect(action.assembly.name).toBe(request.name);
        }
        done();
      });
    });

    it('should handle empty request gracefully', (done) => {
      const request = {
        assemblyId: 'assembly-1',
        name: 'Updated Name',
      };

      actions$ = of(AssemblyActions.updateAssembly({ request }));

      effects.updateAssembly$.subscribe((action) => {
        expect(action.type).toBe(AssemblyActions.updateAssemblySuccess.type);
        if (action.type === AssemblyActions.updateAssemblySuccess.type) {
          expect(action.assembly).toBeDefined();
          expect(action.assembly.id).toBe(request.assemblyId);
        }
        done();
      });
    });
  });

  // ============================================
  // UPDATE ASSEMBLY STATUS
  // ============================================

  describe('updateAssemblyStatus$', () => {
    it('should dispatch updateAssemblyStatusSuccess when status is updated', (done) => {
      const assemblyId = 'assembly-1';
      const status = AssemblyStatusType.InFabrication;

      actions$ = of(AssemblyActions.updateAssemblyStatus({ assemblyId, status }));

      effects.updateAssemblyStatus$.subscribe((action) => {
        expect(action).toEqual(AssemblyActions.updateAssemblyStatusSuccess({ assemblyId, status }));
        done();
      });
    });
  });

  // ============================================
  // DELETE ASSEMBLY
  // ============================================

  describe('deleteAssembly$', () => {
    it('should dispatch deleteAssemblySuccess when assembly is deleted', (done) => {
      const assemblyId = 'assembly-1';

      actions$ = of(AssemblyActions.deleteAssembly({ assemblyId }));

      effects.deleteAssembly$.subscribe((action) => {
        expect(action).toEqual(AssemblyActions.deleteAssemblySuccess({ assemblyId }));
        done();
      });
    });
  });

  // ============================================
  // GET SUGGESTED ASSEMBLIES
  // ============================================

  describe('getSuggestedAssemblies$', () => {
    it('should dispatch getSuggestedAssembliesSuccess with suggestions', (done) => {
      const modelId = 'model-123';
      const domain = DomainType.Duct;
      const mockSuggestions: AssemblySuggestion[] = [
        {
          elementIds: ['elem-1', 'elem-2'],
          confidence: 0.9,
          reason: 'Connected elements',
          preview: {
            elementIds: ['elem-1', 'elem-2'],
            elementCount: 2,
            estimatedWeight: 50,
            dimensions: { min: { x: 0, y: 0, z: 0 }, max: { x: 100, y: 100, z: 100 } },
            suggestedName: 'Assembly-001',
            parts: [],
          },
        },
      ];

      assemblyCreationService.generateSuggestions.mockReturnValue(mockSuggestions);

      actions$ = of(AssemblyActions.getSuggestedAssemblies({ modelId, domain }));

      effects.getSuggestedAssemblies$.subscribe((action) => {
        expect(action).toEqual(
          AssemblyActions.getSuggestedAssembliesSuccess({
            suggestions: mockSuggestions,
          })
        );
        expect(assemblyCreationService.generateSuggestions).toHaveBeenCalledWith(expect.any(Array), domain, []);
        done();
      });
    });

    it('should dispatch getSuggestedAssembliesFailure on error', (done) => {
      const modelId = 'model-123';
      const domain = DomainType.Duct;

      assemblyCreationService.generateSuggestions.mockImplementation(() => {
        throw new Error('Failed to generate suggestions');
      });

      actions$ = of(AssemblyActions.getSuggestedAssemblies({ modelId, domain }));

      effects.getSuggestedAssemblies$.subscribe((action) => {
        expect(action).toEqual(
          AssemblyActions.getSuggestedAssembliesFailure({
            error: 'Failed to generate suggestions',
          })
        );
        done();
      });
    });
  });

  // ============================================
  // GENERATE ASSEMBLY NAME
  // ============================================

  describe('generateAssemblyName$', () => {
    it('should dispatch generateAssemblyNameSuccess with sequential name', (done) => {
      const modelId = 'model-123';
      const domain = DomainType.Duct;
      const path = ['root', 'assembly'];
      const expectedName = 'Assembly-003';

      assemblyCreationService.generateSequentialName.mockReturnValue(expectedName);

      actions$ = of(AssemblyActions.generateAssemblyName({ domain, path, modelId }));

      effects.generateAssemblyName$.subscribe((action) => {
        expect(action).toEqual(AssemblyActions.generateAssemblyNameSuccess({ name: expectedName }));
        expect(assemblyCreationService.generateSequentialName).toHaveBeenCalledWith(domain, [], path);
        done();
      });
    });

    it('should fallback to generateAssemblyName on error', (done) => {
      const modelId = 'model-123';
      const domain = DomainType.Duct;
      const path = ['root'];
      const fallbackName = 'Assembly-001';

      assemblyCreationService.generateSequentialName.mockImplementation(() => {
        throw new Error('Sequential name failed');
      });
      assemblyCreationService.generateAssemblyName.mockReturnValue(fallbackName);

      actions$ = of(AssemblyActions.generateAssemblyName({ domain, path, modelId }));

      effects.generateAssemblyName$.subscribe((action) => {
        expect(action).toEqual(AssemblyActions.generateAssemblyNameSuccess({ name: fallbackName }));
        expect(assemblyCreationService.generateAssemblyName).toHaveBeenCalledWith(domain, 0);
        done();
      });
    });
  });

  // ============================================
  // ASSIGN ASSEMBLY TO WORK PACKAGE
  // ============================================

  describe('assignAssemblyToWorkPackage$', () => {
    it('should dispatch assignAssemblyToWorkPackageSuccess when assignment is made', (done) => {
      const assemblyId = 'assembly-1';
      const workPackageId = 'wp-1';

      actions$ = of(AssemblyActions.assignAssemblyToWorkPackage({ assemblyId, workPackageId }));

      effects.assignAssemblyToWorkPackage$.subscribe((action) => {
        expect(action).toEqual(
          AssemblyActions.assignAssemblyToWorkPackageSuccess({
            assemblyId,
            workPackageId,
          })
        );
        done();
      });
    });
  });

  // ============================================
  // LOGGING EFFECTS
  // ============================================

  describe('logging effects', () => {
    it('logAssemblyCreated$ should log on assembly creation success', (done) => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      const result = {
        success: true,
        assemblyId: 'assembly-123',
        assembly: mockAssemblyItem,
      };

      actions$ = of(AssemblyActions.createAssemblySuccess({ result }));

      effects.logAssemblyCreated$.subscribe(() => {
        expect(consoleSpy).toHaveBeenCalledWith('✅ Assembly created successfully:', result.assemblyId);
        consoleSpy.mockRestore();
        done();
      });
    });

    it('logAssemblyDeleted$ should log on assembly deletion success', (done) => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      const assemblyId = 'assembly-123';

      actions$ = of(AssemblyActions.deleteAssemblySuccess({ assemblyId }));

      effects.logAssemblyDeleted$.subscribe(() => {
        expect(consoleSpy).toHaveBeenCalledWith('🗑️ Assembly deleted:', assemblyId);
        consoleSpy.mockRestore();
        done();
      });
    });

    it('logErrors$ should log on failure actions', (done) => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      const error = 'Test error';

      actions$ = of(AssemblyActions.createAssemblyFailure({ error }));

      effects.logErrors$.subscribe(() => {
        expect(consoleSpy).toHaveBeenCalledWith('❌ Assembly operation failed:', error);
        consoleSpy.mockRestore();
        done();
      });
    });
  });
});
