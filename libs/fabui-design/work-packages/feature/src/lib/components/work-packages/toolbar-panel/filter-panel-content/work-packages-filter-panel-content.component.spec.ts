import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { ShopStructureService, WorkPackagesService } from '@hcworkspace/fabui-design/work-packages/data-access';
import { WorkPackagesFilterPanelContentComponent } from './work-packages-filter-panel-content.component';

describe('WorkPackagesFilterPanelContentComponent', () => {
  let fixture: ComponentFixture<WorkPackagesFilterPanelContentComponent>;
  let component: WorkPackagesFilterPanelContentComponent;

  const workPackagesSignal = signal([]);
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
  };

  const shopStructureMock = {
    allWorkAreas: jest.fn().mockReturnValue([
      { slug: 'copper', name: 'Copper Area' },
      { slug: 'carbon-steel', name: 'Carbon Steel Area' },
      { slug: 'pvc', name: 'PVC Area' },
      { slug: 'hangers', name: 'Hangers Area' },
      { slug: 'duct', name: 'Duct Area' },
    ]),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkPackagesFilterPanelContentComponent],
      providers: [
        { provide: WorkPackagesService, useValue: workPackagesServiceMock },
        { provide: ShopStructureService, useValue: shopStructureMock },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkPackagesFilterPanelContentComponent);
    component = fixture.componentInstance;
  });

  it('should hydrate status from currentFilter on init', () => {
    fixture.componentRef.setInput('currentFilter', { statuses: ['In Progress', 'Completed'] });
    fixture.componentRef.setInput('filterScope', 'global-board');
    fixture.detectChanges();

    const statusSection = component.filterConfig().sections.find((s) => s.id === 'status');
    expect(statusSection?.selectedValues).toEqual(['In Progress', 'Completed']);
  });

  it('should rehydrate when filterScope changes', () => {
    fixture.componentRef.setInput('currentFilter', { statuses: ['In Progress'] });
    fixture.componentRef.setInput('filterScope', 'global-table');
    fixture.detectChanges();

    fixture.componentRef.setInput('currentFilter', { statuses: ['Ready for Fab'], materials: ['Copper'] });
    fixture.componentRef.setInput('filterScope', 'global-board');
    fixture.detectChanges();

    const statusSection = component.filterConfig().sections.find((s) => s.id === 'status');
    const materialSection = component.filterConfig().sections.find((s) => s.id === 'material');
    expect(statusSection?.selectedValues).toEqual(['Ready for Fab']);
    expect(materialSection?.selectedValues).toEqual(['Copper']);
  });
});
