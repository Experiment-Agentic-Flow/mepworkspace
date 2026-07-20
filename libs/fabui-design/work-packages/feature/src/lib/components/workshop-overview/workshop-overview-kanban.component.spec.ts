import { CUSTOM_ELEMENTS_SCHEMA, computed, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { AssemblyFacade } from '@hcworkspace/fabui-design/shared/data-access';
import {
  Checkpoint,
  CheckpointService,
  StatusRollupService,
  WorkflowService,
} from '@hcworkspace/fabui-design/shop-floor/data-access';
import {
  DEFAULT_DEPARTMENT_STATUS,
  ShopStructureService,
  WorkArea,
  WorkPackage,
  WorkPackagesService,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { FeatureVisibilityService } from '@hcworkspace/fabui-design/shared/util';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { WpFocusContextService } from '@hcworkspace/fabui-design/shared/data-access';
import { StageColumnData, WorkshopOverviewKanbanComponent } from './workshop-overview-kanban.component';

function baseWp(overrides: Partial<WorkPackage> = {}): WorkPackage {
  return {
    id: 'wp-1',
    name: 'Test Package',
    priority: 1,
    packageId: 'WP-1001',
    projectId: 'project-1',
    status: 'In Progress',
    workshopAssignments: [{ workshopSlug: 'fab-shop', priority: 1 }],
    assemblyCount: 2,
    progress: 50,
    completedItems: 5,
    totalItems: 10,
    tags: [],
    workAreaSlugs: ['copper'],
    materials: ['Copper'],
    createdAt: new Date(),
    updatedAt: new Date(),
    isReleasedToShop: true,
    isOnHold: false,
    isAtRisk: false,
    departmentStatus: DEFAULT_DEPARTMENT_STATUS,
    ...overrides,
  };
}

describe('WorkshopOverviewKanbanComponent', () => {
  let fixture: ComponentFixture<WorkshopOverviewKanbanComponent>;
  let component: WorkshopOverviewKanbanComponent;

  const copperArea: WorkArea = {
    id: 'wa-copper',
    name: 'Copper Area',
    slug: 'copper',
    color: '#b87333',
    workshopId: 'ws-1',
    workflowId: 'wf-copper',
  };

  const cuttingCheckpoint: Checkpoint = {
    id: 'cp-cutting',
    name: 'Cutting',
    department: 'fabrication',
    sortOrder: 1,
    workAreaSlug: 'copper',
  };

  const shippingCheckpoint: Checkpoint = {
    id: 'cp-shipping',
    name: 'Shipping',
    department: 'shipping',
    sortOrder: 2,
    workAreaSlug: 'copper',
  };

  const workPackagesSignal = signal<WorkPackage[]>([baseWp()]);
  const checkpointsSignal = signal<Checkpoint[]>([cuttingCheckpoint, shippingCheckpoint]);

  const checkpointServiceMock = {
    checkpoints: checkpointsSignal,
    getAssemblyStatus: jest.fn().mockReturnValue({ status: 'Queued' }),
    getCurrentCheckpointForAssembly: jest.fn().mockReturnValue('cp-cutting'),
    getCheckpointListForWorkArea: jest.fn().mockReturnValue([cuttingCheckpoint, shippingCheckpoint]),
  };

  const workflowServiceMock = {
    getOrderedCheckpointsForWorkflow: jest
      .fn()
      .mockReturnValue([{ checkpoint: cuttingCheckpoint }, { checkpoint: shippingCheckpoint }]),
    getWorkflowForWorkArea: jest.fn().mockReturnValue({ id: 'wf-copper' }),
  };

  const shopStructureMock = {
    workshops: jest.fn().mockReturnValue([{ slug: 'fab-shop', name: 'Fab Shop', workAreas: [copperArea] }]),
    allWorkAreas: jest.fn().mockReturnValue([copperArea]),
    getWorkAreaBySlug: jest.fn().mockImplementation((slug: string) => (slug === 'copper' ? copperArea : undefined)),
  };

  const workPackagesServiceMock = {
    workPackages: workPackagesSignal,
    workPackagesForList: computed(() => workPackagesSignal().filter((wp) => !wp.isSplit)),
    workPackagesForBoard: computed(() => {
      const packages = workPackagesSignal();
      const splitOriginalIds = new Set(
        packages.filter((wp) => wp.isSplit && wp.splitFromId).map((wp) => wp.splitFromId as string)
      );
      return packages.filter((wp) => !splitOriginalIds.has(wp.id));
    }),
    getProjectById: jest.fn().mockReturnValue({ id: 'project-1', name: 'Miller Works', color: '#0063a3' }),
  };

  const assemblyFacadeMock = {
    allAssemblies$: of([]),
    modelItems$: of([]),
    fabricationDataInitialized$: new BehaviorSubject(false),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    assemblyFacadeMock.allAssemblies$ = of([]);
    assemblyFacadeMock.fabricationDataInitialized$ = new BehaviorSubject(false);

    await TestBed.configureTestingModule({
      imports: [WorkshopOverviewKanbanComponent],
      providers: [
        { provide: WorkPackagesService, useValue: workPackagesServiceMock },
        { provide: ShopStructureService, useValue: shopStructureMock },
        { provide: CheckpointService, useValue: checkpointServiceMock },
        { provide: WorkflowService, useValue: workflowServiceMock },
        {
          provide: StatusRollupService,
          useValue: {
            isBottleneck: jest.fn().mockReturnValue(false),
            getWorkPackageShopStatus: jest.fn().mockReturnValue('queued'),
          },
        },
        { provide: AssemblyFacade, useValue: assemblyFacadeMock },
        { provide: WpFocusContextService, useValue: { navigateWorkPackageToFocusPage: jest.fn() } },
        { provide: Router, useValue: { navigate: jest.fn() } },
        { provide: MepToastService, useValue: { warning: jest.fn() } },
        { provide: FeatureVisibilityService, useValue: { isVisible: jest.fn().mockReturnValue(signal(false)) } },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkshopOverviewKanbanComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('workAreaSlug', 'copper');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should populate stage lanes from scoped work packages', () => {
    assemblyFacadeMock.allAssemblies$ = of([{ id: 'assy-1', name: 'Spool 1', workPackageId: 'wp-1' }] as never[]);
    checkpointServiceMock.getCurrentCheckpointForAssembly.mockReturnValue('cp-cutting');
    checkpointServiceMock.getAssemblyStatus.mockReturnValue({ status: 'InProgress' });

    fixture = TestBed.createComponent(WorkshopOverviewKanbanComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('workAreaSlug', 'copper');
    fixture.detectChanges();

    const stages = component.stageData();
    expect(stages.length).toBeGreaterThan(0);
    const cutting = stages.find((stage) => stage.checkpoint.id === 'cp-cutting');
    expect(cutting?.inProgress.length).toBe(1);
  });

  it('should expose lane view labels for checkpoint headers', () => {
    fixture.componentRef.setInput('laneViewMode', 'in-progress');
    fixture.detectChanges();
    expect(component.laneViewLabel()).toBe('In progress');

    fixture.componentRef.setInput('laneViewMode', 'queued');
    fixture.detectChanges();
    expect(component.laneViewLabel()).toBe('Queued');
  });

  it('should count only visible lanes for in-progress mode', () => {
    const stage: StageColumnData = {
      checkpoint: cuttingCheckpoint,
      queued: [
        {
          workPackage: baseWp(),
          projectName: 'P',
          projectColor: '#000',
          assemblyCount: 1,
          bottleneck: false,
          dueLabel: null,
          dueUrgency: null,
          lane: 'queued',
        },
      ],
      inProgress: [
        {
          workPackage: baseWp({ id: 'wp-2' }),
          projectName: 'P',
          projectColor: '#000',
          assemblyCount: 1,
          bottleneck: false,
          dueLabel: null,
          dueUrgency: null,
          lane: 'in-progress',
        },
      ],
      hold: [],
    };

    fixture.componentRef.setInput('laneViewMode', 'in-progress');
    fixture.detectChanges();

    expect(component.stageTotalCount(stage)).toBe(1);
  });

  it('should count only visible lanes for queued mode', () => {
    const stage: StageColumnData = {
      checkpoint: cuttingCheckpoint,
      queued: [
        {
          workPackage: baseWp(),
          projectName: 'P',
          projectColor: '#000',
          assemblyCount: 1,
          bottleneck: false,
          dueLabel: null,
          dueUrgency: null,
          lane: 'queued',
        },
      ],
      inProgress: [
        {
          workPackage: baseWp({ id: 'wp-2' }),
          projectName: 'P',
          projectColor: '#000',
          assemblyCount: 1,
          bottleneck: false,
          dueLabel: null,
          dueUrgency: null,
          lane: 'in-progress',
        },
      ],
      hold: [],
    };

    fixture.componentRef.setInput('laneViewMode', 'queued');
    fixture.detectChanges();

    expect(component.stageTotalCount(stage)).toBe(1);
  });

  it('should include hold cards in stage total for both lane modes', () => {
    const holdCard = {
      workPackage: baseWp({ id: 'wp-hold' }),
      projectName: 'P',
      projectColor: '#000',
      assemblyCount: 1,
      bottleneck: false,
      dueLabel: null,
      dueUrgency: null,
      lane: 'hold' as const,
    };
    const stage: StageColumnData = {
      checkpoint: cuttingCheckpoint,
      queued: [],
      inProgress: [],
      hold: [holdCard],
    };

    fixture.componentRef.setInput('laneViewMode', 'in-progress');
    fixture.detectChanges();
    expect(component.stageTotalCount(stage)).toBe(1);
  });

  it('should compute assembly progress from completed work package status', () => {
    const wp = baseWp({ assemblyCount: 4, status: 'Completed' });

    const progress = component.assemblyProgressFor(wp);

    expect(progress.total).toBe(4);
    expect(progress.completed).toBe(4);
    expect(progress.percent).toBe(100);
  });

  it('should compute zero completed assemblies for in-progress work package without assemblies', () => {
    const wp = baseWp({ assemblyCount: 3, status: 'In Progress' });

    const progress = component.assemblyProgressFor(wp);

    expect(progress.total).toBe(3);
    expect(progress.completed).toBe(0);
    expect(progress.percent).toBe(0);
  });

  it('should compute assembly progress from seedAssemblyProgress when no model assemblies', () => {
    const wp = baseWp({
      assemblyCount: 0,
      status: 'Released to Shop',
      seedAssemblyProgress: { completed: 4, total: 12 },
    });

    const progress = component.assemblyProgressFor(wp);

    expect(progress.total).toBe(12);
    expect(progress.completed).toBe(4);
    expect(progress.percent).toBe(33);
  });

  it('should render lifecycle status badge on work package cards', () => {
    assemblyFacadeMock.allAssemblies$ = of([{ id: 'assy-1', name: 'Spool 1', workPackageId: 'wp-1' }] as never[]);
    checkpointServiceMock.getCurrentCheckpointForAssembly.mockReturnValue('cp-cutting');
    checkpointServiceMock.getAssemblyStatus.mockReturnValue({ status: 'InProgress' });

    fixture = TestBed.createComponent(WorkshopOverviewKanbanComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('workAreaSlug', 'copper');
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('.wp-status-badge');
    expect(badge?.textContent?.trim()).toBe('In Progress');
  });

  it('should compute assembly progress when all workflow checkpoints are complete', () => {
    assemblyFacadeMock.allAssemblies$ = of([
      { id: 'assy-1', name: 'Spool 1', workPackageId: 'wp-1' },
      { id: 'assy-2', name: 'Spool 2', workPackageId: 'wp-1' },
    ] as never[]);
    checkpointServiceMock.getAssemblyStatus.mockReturnValue({ status: 'Complete' });

    fixture = TestBed.createComponent(WorkshopOverviewKanbanComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('workAreaSlug', 'copper');
    fixture.detectChanges();

    const progress = component.assemblyProgressFor(baseWp());

    expect(progress.total).toBe(2);
    expect(progress.completed).toBe(2);
    expect(progress.percent).toBe(100);
  });
});
