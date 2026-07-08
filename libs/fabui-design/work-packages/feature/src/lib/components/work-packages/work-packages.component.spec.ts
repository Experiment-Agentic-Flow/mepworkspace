import { CUSTOM_ELEMENTS_SCHEMA, computed, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import {
  DEFAULT_DEPARTMENT_STATUS,
  ShopStructureService,
  WorkPackage,
  WorkPackagesService,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import {
  NavigationOriginService,
  WpCreationContextService,
  WpFocusContextService,
} from '@hcworkspace/fabui-design/shared/data-access';
import { FeatureVisibilityService } from '@hcworkspace/fabui-design/shared/util';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { WorkPackagesComponent } from './work-packages.component';

function baseWp(overrides: Partial<WorkPackage> = {}): WorkPackage {
  return {
    id: 'wp-1',
    name: 'Test Package',
    priority: 1,
    packageId: 'WP-1001',
    projectId: 'project-1',
    status: 'In Progress',
    workshopAssignments: [{ workshopSlug: 'pipe-shop', assignedAt: new Date() }],
    assemblyCount: 0,
    progress: 0,
    completedItems: 0,
    totalItems: 0,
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

describe('WorkPackagesComponent filter isolation', () => {
  let fixture: ComponentFixture<WorkPackagesComponent>;
  let component: WorkPackagesComponent;

  const workPackagesSignal = signal<WorkPackage[]>([
    baseWp(),
    baseWp({ id: 'wp-2', status: 'Ready for Fab', name: 'Ready Package' }),
    baseWp({ id: 'wp-3', status: 'Draft', name: 'Draft Package' }),
  ]);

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
    getProjects: jest.fn().mockReturnValue(of([])),
    getWorkshops: jest.fn().mockReturnValue(of([])),
    getWorkPackagesPaginated: jest.fn().mockReturnValue(
      of({
        data: [],
        pagination: {
          pageIndex: 0,
          pageSize: 25,
          totalItems: 0,
          totalPages: 0,
          hasPrevious: false,
          hasNext: false,
        },
      })
    ),
  };

  const shopStructureMock = {
    getWorkshopName: jest.fn((slug: string) => slug),
    getWorkAreaName: jest.fn((slug: string) => slug),
    allWorkAreas: jest.fn().mockReturnValue([]),
    workshops: jest.fn().mockReturnValue([]),
  };

  const visible = signal(true);

  beforeEach(async () => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      }),
    });

    await TestBed.configureTestingModule({
      imports: [WorkPackagesComponent],
      providers: [
        { provide: WorkPackagesService, useValue: workPackagesServiceMock },
        { provide: ShopStructureService, useValue: shopStructureMock },
        { provide: Router, useValue: { navigate: jest.fn() } },
        { provide: MepToastService, useValue: { success: jest.fn(), warning: jest.fn() } },
        { provide: WpCreationContextService, useValue: { setContext: jest.fn() } },
        { provide: NavigationOriginService, useValue: { setReturnTarget: jest.fn() } },
        { provide: WpFocusContextService, useValue: { navigateWorkPackageToFocusPage: jest.fn() } },
        {
          provide: FeatureVisibilityService,
          useValue: {
            isVisible: jest.fn().mockReturnValue(visible),
          },
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkPackagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('keeps table and board filters independent when switching views', () => {
    component.onFilterChange({ statuses: ['Draft'], materials: ['Copper'] });
    component.onViewModeChange('board');
    component.onFilterChange({ statuses: ['Ready for Fab'], workshopSlugs: ['pipe-shop'] });

    component.onViewModeChange('table');
    expect(component.activeFilter().statuses).toEqual(['Draft']);
    expect(component.activeFilter().materials).toEqual(['Copper']);

    component.onViewModeChange('board');
    expect(component.activeFilter().statuses).toEqual(['Ready for Fab']);
    expect(component.activeFilter().workshopSlugs).toEqual(['pipe-shop']);
  });

  it('updates boardFilter.statuses when toggling status chips', () => {
    component.onViewModeChange('board');
    component.toggleBoardStatusFilter('Ready for Fab');

    expect(component.boardStatusFilters()).toContain('Released to Shop');
    expect(component.boardStatusFilters()).toContain('In Progress');
    expect(component.boardStatusFilters()).toContain('Ready for Fab');
    expect(component.activeFilter().statuses).toEqual(
      expect.arrayContaining(['Released to Shop', 'In Progress', 'Ready for Fab'])
    );
  });

  it('allows clearing all status chips without reverting to default', () => {
    component.onViewModeChange('board');
    component.toggleBoardStatusFilter('Released to Shop');
    component.toggleBoardStatusFilter('In Progress');

    expect(component.boardStatusFilters()).toEqual([]);
    expect(component.isAllBoardStatusFiltersActive()).toBe(true);
    expect(component.activeFilter().statuses).toBeUndefined();
  });

  it('selectAllBoardStatusFilters clears status chip filters', () => {
    component.onViewModeChange('board');
    component.selectAllBoardStatusFilters();

    expect(component.boardStatusFilters()).toEqual([]);
    expect(component.isAllBoardStatusFiltersActive()).toBe(true);
  });

  it('filters board packages using boardFilter', () => {
    component.onViewModeChange('board');
    component.onFilterChange({ statuses: ['Ready for Fab'] });

    expect(component.boardWorkPackages().map((wp) => wp.id)).toEqual(['wp-2']);
  });

  it('emits embeddedFilterChange when search changes in embedded mode', () => {
    const emitted: unknown[] = [];
    component.embeddedFilterChange.subscribe((f) => emitted.push(f));

    fixture.componentRef.setInput('embedded', true);
    fixture.componentRef.setInput('externalFilter', { statuses: ['Draft'] });
    fixture.detectChanges();

    component.onSearchChange('copper');
    expect(emitted[0]).toEqual({ statuses: ['Draft'], searchTerm: 'copper' });
  });
});

describe('WorkPackagesComponent focus navigation', () => {
  let fixture: ComponentFixture<WorkPackagesComponent>;
  let component: WorkPackagesComponent;
  let navigateWorkPackageToFocusPage: jest.Mock;

  const focusableWp = baseWp({ assemblyCount: 2, totalItems: 10 });
  const focusWorkPackagesSignal = signal([focusableWp]);

  beforeEach(async () => {
    navigateWorkPackageToFocusPage = jest.fn();

    await TestBed.configureTestingModule({
      imports: [WorkPackagesComponent],
      providers: [
        {
          provide: WorkPackagesService,
          useValue: {
            workPackages: focusWorkPackagesSignal,
            workPackagesForList: computed(() => focusWorkPackagesSignal().filter((wp) => !wp.isSplit)),
            workPackagesForBoard: computed(() => {
              const packages = focusWorkPackagesSignal();
              const splitOriginalIds = new Set(
                packages.filter((wp) => wp.isSplit && wp.splitFromId).map((wp) => wp.splitFromId as string)
              );
              return packages.filter((wp) => !splitOriginalIds.has(wp.id));
            }),
            getProjects: jest.fn().mockReturnValue(of([])),
            getWorkshops: jest.fn().mockReturnValue(of([])),
            getWorkPackagesPaginated: jest.fn().mockReturnValue(
              of({
                data: [],
                pagination: {
                  pageIndex: 0,
                  pageSize: 25,
                  totalItems: 0,
                  totalPages: 0,
                  hasPrevious: false,
                  hasNext: false,
                },
              })
            ),
          },
        },
        {
          provide: ShopStructureService,
          useValue: {
            getWorkshopName: jest.fn((slug: string) => slug),
            getWorkAreaName: jest.fn((slug: string) => slug),
            allWorkAreas: jest.fn().mockReturnValue([]),
            workshops: jest.fn().mockReturnValue([]),
          },
        },
        { provide: Router, useValue: { navigate: jest.fn() } },
        { provide: MepToastService, useValue: { success: jest.fn(), warning: jest.fn() } },
        { provide: WpCreationContextService, useValue: { setContext: jest.fn() } },
        { provide: NavigationOriginService, useValue: { setReturnTarget: jest.fn() } },
        {
          provide: WpFocusContextService,
          useValue: { navigateWorkPackageToFocusPage },
        },
        {
          provide: FeatureVisibilityService,
          useValue: {
            isVisible: jest.fn().mockReturnValue(signal(true)),
          },
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkPackagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('returns to /work-packages when opening focus from the standalone page', () => {
    component.onWorkPackagePrimaryActivate(focusableWp);

    expect(navigateWorkPackageToFocusPage).toHaveBeenCalledWith(
      focusableWp,
      undefined,
      expect.anything(),
      expect.anything(),
      { commands: ['/work-packages'] }
    );
  });

  it('returns to project work-packages tab when opening focus while embedded', () => {
    fixture.componentRef.setInput('embedded', true);
    fixture.componentRef.setInput('projectId', 'project-1');
    fixture.detectChanges();

    component.onWorkPackagePrimaryActivate(focusableWp);

    expect(navigateWorkPackageToFocusPage).toHaveBeenCalledWith(
      focusableWp,
      undefined,
      expect.anything(),
      expect.anything(),
      {
        commands: ['/projects', 'project-1'],
        queryParams: { tab: 'work-packages' },
      }
    );
  });
});
