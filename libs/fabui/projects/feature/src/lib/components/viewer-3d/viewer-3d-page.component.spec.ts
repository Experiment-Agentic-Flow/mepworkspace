import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { EMPTY, Subject, of } from 'rxjs';
import { AssembliesFacade } from '@hcworkspace/fabui/assemblies/data-access';
import { IAssembly } from '@hcworkspace/fabui/assemblies/models';
import { ProjectModelsService } from '@hcworkspace/fabui/project-models/data-access';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project } from '@hcworkspace/fabui/projects/models';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { BillOfMaterialsFacade, Fab3DSelectionRef } from '@hcworkspace/fabui/bill-of-materials/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Viewer3DPageComponent } from './viewer-3d-page.component';

describe('Viewer3DPageComponent', () => {
  let component: Viewer3DPageComponent;
  let createAssemblySuccessSubject: Subject<{ assembly: IAssembly }>;
  let createAssemblyFailureSubject: Subject<{ error: string }>;
  let updateAssemblySuccessSubject: Subject<{ assembly: IAssembly }>;
  let updateAssemblyFailureSubject: Subject<void>;
  let selectionSubject: Subject<Fab3DSelectionRef[]>;
  let assembliesFacade: {
    assemblies$: ReturnType<typeof of>;
    loading$: ReturnType<typeof of>;
    activeAssembly$: ReturnType<typeof of>;
    creationDefaults$: ReturnType<typeof of>;
    createAssemblySuccess$: Subject<{ assembly: IAssembly }>;
    createAssemblyFailure$: Subject<{ error: string }>;
    updateAssemblySuccess$: Subject<{ assembly: IAssembly }>;
    updateAssemblyFailure$: Subject<void>;
    loadAssemblies: jest.Mock;
    getCreationDefaults: jest.Mock;
    enterCreationMode: jest.Mock;
    exitCreationMode: jest.Mock;
    enterEditMode: jest.Mock;
    exitEditMode: jest.Mock;
    setSelectedParts: jest.Mock;
    createAssembly: jest.Mock;
    updateAssembly: jest.Mock;
    setActiveAssembly: jest.Mock;
  };
  let workPackagesFacade: {
    workPackages$: ReturnType<typeof of>;
    getWorkPackagesByProject: jest.Mock;
  };
  let selectedProjectSubject: Subject<Project | null>;
  let projectsFacade: {
    selectedProject$: Subject<Project | null>;
    getProjectById: jest.Mock;
  };
  let viewer3DFacade: {
    selection$: Subject<Fab3DSelectionRef[]>;
    clearSelection: jest.Mock;
    setSelection: jest.Mock;
    getProperties: jest.Mock;
  };

  beforeEach(() => {
    createAssemblySuccessSubject = new Subject<{ assembly: IAssembly }>();
    createAssemblyFailureSubject = new Subject<{ error: string }>();
    updateAssemblySuccessSubject = new Subject<{ assembly: IAssembly }>();
    updateAssemblyFailureSubject = new Subject<void>();
    selectionSubject = new Subject<Fab3DSelectionRef[]>();
    assembliesFacade = {
      assemblies$: of([]),
      loading$: of(false),
      activeAssembly$: of(undefined),
      creationDefaults$: of(null),
      createAssemblySuccess$: createAssemblySuccessSubject,
      createAssemblyFailure$: createAssemblyFailureSubject,
      updateAssemblySuccess$: updateAssemblySuccessSubject,
      updateAssemblyFailure$: updateAssemblyFailureSubject,
      loadAssemblies: jest.fn(),
      getCreationDefaults: jest.fn(),
      enterCreationMode: jest.fn(),
      exitCreationMode: jest.fn(),
      enterEditMode: jest.fn(),
      exitEditMode: jest.fn(),
      setSelectedParts: jest.fn(),
      createAssembly: jest.fn(),
      updateAssembly: jest.fn(),
      setActiveAssembly: jest.fn(),
    };

    workPackagesFacade = {
      workPackages$: of([]),
      getWorkPackagesByProject: jest.fn(),
    };

    selectedProjectSubject = new Subject<Project | null>();
    projectsFacade = {
      selectedProject$: selectedProjectSubject,
      getProjectById: jest.fn(),
    };

    viewer3DFacade = {
      selection$: selectionSubject,
      clearSelection: jest.fn(),
      setSelection: jest.fn(),
      getProperties: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            params: of({ projectId: 'project-1' }),
            queryParamMap: of(convertToParamMap({ modelId: 'model-a' })),
          },
        },
        {
          provide: ProjectModelsService,
          useValue: {
            searchModelsByProject: jest.fn(() => of({ data: [] })),
          },
        },
        {
          provide: AssembliesFacade,
          useValue: assembliesFacade,
        },
        {
          provide: WorkPackagesFacade,
          useValue: workPackagesFacade,
        },
        {
          provide: BillOfMaterialsFacade,
          useValue: viewer3DFacade,
        },
        {
          provide: ProjectsFacade,
          useValue: projectsFacade,
        },
        {
          provide: MepToastService,
          useValue: { success: jest.fn(), error: jest.fn() },
        },
        {
          provide: TranslocoService,
          useValue: { translate: jest.fn().mockReturnValue('Assembly created successfully') },
        },
      ],
    });

    component = TestBed.runInInjectionContext(() => new Viewer3DPageComponent());
  });

  it('should load assemblies for the current project', () => {
    component.loadProjectData('project-1');

    expect(assembliesFacade.loadAssemblies).toHaveBeenCalledWith(
      {
        projectId: 'project-1',
        pagination: { pageIndex: 0, pageSize: 100 },
      },
      'viewer-3d-page'
    );
  });

  it('should load work packages for the current project', () => {
    component.loadProjectData('project-1');

    expect(workPackagesFacade.getWorkPackagesByProject).toHaveBeenCalledWith(
      'project-1',
      {
        pagination: { pageIndex: 0, pageSize: 500 },
      },
      'viewer-3d-page'
    );
  });

  it('should request the project by id for the current project', () => {
    component.loadProjectData('project-1');

    expect(projectsFacade.getProjectById).toHaveBeenCalledWith('project-1', 'viewer-3d-page');
  });

  it('should default project to null before it loads', () => {
    expect(component.project()).toBeNull();
  });

  it('should expose the full project once the selected project is loaded', () => {
    selectedProjectSubject.next({ id: 'project-1', name: 'Test Project' } as Project);

    expect(component.project()).toEqual({ id: 'project-1', name: 'Test Project' });
  });

  it('should show the assemblies list immediately when the assemblies panel is opened', () => {
    component.onToolbarToolSelected({ id: 'assemblies' } as never);

    expect(component.isPanelOpen()).toBe(true);
    expect(component.showAssembliesList()).toBe(true);
  });

  it('should set the active assembly when a list item is selected', () => {
    component.onAssemblySelected({ id: 'assembly-7' } as never);

    expect(assembliesFacade.setActiveAssembly).toHaveBeenCalledWith('assembly-7');
  });

  it('should show a success toast and hide the create form when assembly creation succeeds', () => {
    const toastService = TestBed.inject(MepToastService);
    const translocoService = TestBed.inject(TranslocoService);
    component.isAssembliesCreateFormVisible.set(true);

    createAssemblySuccessSubject.next({ assembly: { name: 'Test Assembly' } as IAssembly });

    expect(translocoService.translate).toHaveBeenCalledWith('projects.viewer3d.toast.assemblyCreated', {
      name: 'Test Assembly',
    });
    expect(toastService.success).toHaveBeenCalledWith('Assembly created successfully', 'toastSuccess-assemblyCreated');
    expect(component.isAssembliesCreateFormVisible()).toBe(false);
  });

  it('should clear selectionLoading when getProperties rejects', async () => {
    viewer3DFacade.getProperties.mockRejectedValue(new Error('viewer error'));

    selectionSubject.next([{ modelId: 'model-1', entities: [{ entityId: 1, guid: 'guid-1' }] }] as Fab3DSelectionRef[]);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(component.selectionLoading()).toBe(false);
  });

  it('should open edit form and call enterEditMode when an assembly is selected', () => {
    const assembly = { id: 'asm-1', name: 'Assembly 1' } as IAssembly;

    component.onAssemblySelected(assembly);

    expect(component.assemblyEditTarget()).toBe(assembly);
    expect(component.isFormVisible()).toBe(true);
    expect(assembliesFacade.setActiveAssembly).toHaveBeenCalledWith('asm-1');
    expect(assembliesFacade.enterEditMode).toHaveBeenCalledWith('asm-1');
  });

  it('should dispatch updateAssembly when patch request is submitted in edit mode', () => {
    const assembly = { id: 'asm-1', name: 'Assembly 1' } as IAssembly;
    component.onAssemblySelected(assembly);

    const patchRequest = { operations: [{ op: 'replace', path: '/status', value: 'complete' }] };
    component.onAssemblyFormSubmitted(patchRequest as never);

    expect(assembliesFacade.updateAssembly).toHaveBeenCalledWith('asm-1', patchRequest, 'viewer-3d-page');
  });

  it('should show success toast and close form when assembly update succeeds', () => {
    const toastService = TestBed.inject(MepToastService);
    const translocoService = TestBed.inject(TranslocoService);
    const assembly = { id: 'asm-1', name: 'Updated Assembly' } as IAssembly;
    component.onAssemblySelected(assembly);

    updateAssemblySuccessSubject.next({ assembly });

    expect(translocoService.translate).toHaveBeenCalledWith('projects.viewer3d.toast.assemblyUpdated', {
      name: 'Updated Assembly',
    });
    expect(toastService.success).toHaveBeenCalledWith('Assembly created successfully', 'toastSuccess-assemblyUpdated');
    expect(component.isFormVisible()).toBe(false);
  });

  it('should set createAssemblyError when assembly creation fails', () => {
    createAssemblyFailureSubject.next({ error: 'Something went wrong' });

    expect(component.createAssemblyError()).toBe('Something went wrong');
  });

  it('should set createAssemblyError when assembly update fails', () => {
    updateAssemblyFailureSubject.next();

    expect(component.createAssemblyError()).toBe('Assembly created successfully');
  });

  it('should clear createAssemblyError when dismissed', () => {
    createAssemblyFailureSubject.next({ error: 'oops' });
    expect(component.createAssemblyError()).toBeTruthy();

    component.dismissCreateAssemblyError();

    expect(component.createAssemblyError()).toBeNull();
  });

  it('should call createAssembly when a create request is submitted', () => {
    const request = { projectId: 'p1', prefix: 'SP', number: 1, partIds: [], color: '#fff' };
    component.onAssemblyFormSubmitted(request);

    expect(assembliesFacade.createAssembly).toHaveBeenCalledWith(request, 'viewer-3d-page');
  });

  it('should not call updateAssembly when patch is submitted without an edit target', () => {
    const patchRequest = { operations: [{ op: 'replace', path: '/status', value: 'done' }] };
    component.onAssemblyFormSubmitted(patchRequest as never);

    expect(assembliesFacade.updateAssembly).not.toHaveBeenCalled();
  });

  it('should call getCreationDefaults when prefix changes and projectId is set', () => {
    component.onAssemblyPrefixChanged('SP');

    expect(assembliesFacade.getCreationDefaults).toHaveBeenCalledWith('project-1', 'SP', 'viewer-3d-page');
  });

  it('should call getCreationDefaults with undefined prefix when prefix is empty', () => {
    component.onAssemblyPrefixChanged('');

    expect(assembliesFacade.getCreationDefaults).toHaveBeenCalledWith('project-1', undefined, 'viewer-3d-page');
  });

  it('should open panel and set active tool for project-models', () => {
    component.onToolbarToolSelected({ id: 'project-models' } as never);

    expect(component.activeTool()).toBe('project-models');
    expect(component.isPanelOpen()).toBe(true);
  });

  it('should open panel and set active tool for work-packages', () => {
    component.onToolbarToolSelected({ id: 'work-packages' } as never);

    expect(component.activeTool()).toBe('work-packages');
    expect(component.isPanelOpen()).toBe(true);
  });

  it('should open panel and set active tool for filter', () => {
    component.onToolbarToolSelected({ id: 'filter' } as never);

    expect(component.activeTool()).toBe('filter');
    expect(component.isPanelOpen()).toBe(true);
  });

  it('should open panel and set active tool for bill-of-materials', () => {
    component.onToolbarToolSelected({ id: 'bill-of-materials' } as never);

    expect(component.activeTool()).toBe('bill-of-materials');
    expect(component.isPanelOpen()).toBe(true);
  });

  it('should close panel and clear active tool for null tool', () => {
    component.onToolbarToolSelected({ id: 'filter' } as never);

    component.onToolbarToolSelected(null);

    expect(component.activeTool()).toBeNull();
    expect(component.isPanelOpen()).toBe(false);
  });

  it('should show assemblies create form and enter creation mode', () => {
    component.showAssembliesCreateForm();

    expect(component.isAssembliesCreateFormVisible()).toBe(true);
    expect(assembliesFacade.enterCreationMode).toHaveBeenCalled();
    expect(assembliesFacade.getCreationDefaults).toHaveBeenCalledWith('project-1');
  });

  it('should hide assemblies create form and clear edit target', () => {
    const assembly = { id: 'asm-1', name: 'Test' } as IAssembly;
    component.onAssemblySelected(assembly);
    expect(component.isFormVisible()).toBe(true);

    component.hideAssembliesCreateForm();

    expect(component.isAssembliesCreateFormVisible()).toBe(false);
    expect(component.assemblyEditTarget()).toBeNull();
    expect(assembliesFacade.exitCreationMode).toHaveBeenCalled();
    expect(assembliesFacade.exitEditMode).toHaveBeenCalled();
  });

  it('should hide form when onAssembliesPanelClose is called while form is visible', () => {
    component.isAssembliesCreateFormVisible.set(true);

    component.onAssembliesPanelClose();

    expect(component.isAssembliesCreateFormVisible()).toBe(false);
  });

  it('should close panel when onAssembliesPanelClose is called while form is not visible', () => {
    component.onToolbarToolSelected({ id: 'assemblies' } as never);
    expect(component.isPanelOpen()).toBe(true);

    component.onAssembliesPanelClose();

    expect(component.isPanelOpen()).toBe(false);
    expect(component.activeTool()).toBeNull();
  });

  it('should set showBoundingBox to true on toggle checked event', () => {
    component.onBoundingBoxToggle({ detail: { checked: true } } as CustomEvent);

    expect(component.showBoundingBox()).toBe(true);
  });

  it('should set showBoundingBox to false when toggle detail is missing', () => {
    component.onBoundingBoxToggle(new Event('change'));

    expect(component.showBoundingBox()).toBe(false);
  });

  it('should add part guid to excludedPartGuids on onRemoveSelectedPart', () => {
    component.onRemoveSelectedPart({ modelId: 'model-1', guid: 'guid-xyz' });

    expect(component.excludedPartGuids().has('guid-xyz')).toBe(true);
  });

  it('should resolve and store selected parts when getProperties succeeds', async () => {
    viewer3DFacade.getProperties.mockResolvedValue({
      partId: 'part-99',
      productName: 'Steel Pipe',
      material: 'Carbon',
      length: '3.5',
      bounds: {
        min: { x: 0, y: 0, z: 0 },
        max: { x: 1, y: 2, z: 3 },
      },
    });

    selectionSubject.next([
      { modelId: 'model-2', entities: [{ entityId: 42, guid: 'abc-123' }] },
    ] as Fab3DSelectionRef[]);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(component.selectedParts()).toHaveLength(1);
    expect(component.selectedParts()[0]).toMatchObject({
      modelId: 'model-2',
      guid: 'abc-123',
      partId: 'part-99',
      title: 'Steel Pipe',
      rawMaterial: 'Carbon',
    });
    expect(component.selectionLoading()).toBe(false);
  });

  it('should clear selected parts and stop loading when selection becomes empty', async () => {
    viewer3DFacade.getProperties.mockResolvedValue({ productName: 'Part' });
    selectionSubject.next([{ modelId: 'model-1', entities: [{ entityId: 1, guid: 'g1' }] }] as Fab3DSelectionRef[]);
    await new Promise((resolve) => setTimeout(resolve, 0));

    selectionSubject.next([]);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(component.selectedParts()).toHaveLength(0);
    expect(component.selectionLoading()).toBe(false);
  });

  it('should filter out excluded guids from formSelectedParts', async () => {
    viewer3DFacade.getProperties.mockResolvedValue({ productName: 'Part' });
    selectionSubject.next([
      {
        modelId: 'model-1',
        entities: [
          { entityId: 1, guid: 'g1' },
          { entityId: 2, guid: 'g2' },
        ],
      },
    ] as Fab3DSelectionRef[]);
    await new Promise((resolve) => setTimeout(resolve, 0));

    component.onRemoveSelectedPart({ modelId: 'model-1', guid: 'g1' });

    expect(component.formSelectedParts()).toHaveLength(1);
    expect(component.formSelectedParts()[0].guid).toBe('g2');
  });
});
