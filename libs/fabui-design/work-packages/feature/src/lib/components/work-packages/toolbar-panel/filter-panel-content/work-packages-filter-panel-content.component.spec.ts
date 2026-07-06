import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { WorkPackagesService } from '@hcworkspace/fabui-design/work-packages/data-access';
import { WorkPackagesFilterPanelContentComponent } from './work-packages-filter-panel-content.component';

describe('WorkPackagesFilterPanelContentComponent', () => {
  let fixture: ComponentFixture<WorkPackagesFilterPanelContentComponent>;
  let component: WorkPackagesFilterPanelContentComponent;

  const workPackagesServiceMock = {
    workPackages: signal([]),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkPackagesFilterPanelContentComponent],
      providers: [{ provide: WorkPackagesService, useValue: workPackagesServiceMock }],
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
