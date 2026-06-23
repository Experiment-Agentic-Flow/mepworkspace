import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import type { WorkPackage } from '@hcworkspace/fabui-design/work-packages/data-access';
import { UnassignedWorkPackageListComponent } from './unassigned-wp-list.component';

describe('UnassignedWorkPackageListComponent', () => {
  let component: UnassignedWorkPackageListComponent;
  let fixture: ComponentFixture<UnassignedWorkPackageListComponent>;

  const sampleWp = (): WorkPackage =>
    ({
      id: 'wp-unassigned-1',
      name: 'HWS-010',
      packageId: 'HWS-010',
      projectId: 'PROJ-001',
      status: 'Draft',
      priority: 1,
      workshopAssignments: [],
      assemblyCount: 0,
      progress: 0,
      completedItems: 0,
      totalItems: 0,
      tags: [],
      workAreaSlugs: [],
      materials: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      isReleasedToShop: false,
      groupCount: 0,
    }) as WorkPackage;

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [UnassignedWorkPackageListComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(UnassignedWorkPackageListComponent);
    component = fixture.componentInstance;
  });

  it('should create when initialized', () => {
    // Act
    fixture.detectChanges();

    // Assert
    expect(component).toBeTruthy();
  });

  it('should start collapsed when unassigned work packages exist', () => {
    // Arrange
    fixture.componentRef.setInput('workPackages', [sampleWp()]);

    // Act
    fixture.detectChanges();

    // Assert
    expect(component.expanded()).toBe(false);
    expect(component.count()).toBe(1);
  });

  it('should emit editRequested when edit is clicked', () => {
    // Arrange
    const wp = sampleWp();
    fixture.componentRef.setInput('workPackages', [wp]);
    fixture.detectChanges();
    const spy = jest.fn();
    component.editRequested.subscribe(spy);

    // Act
    component.onEdit(new Event('click'), wp);

    // Assert
    expect(spy).toHaveBeenCalledWith(wp);
  });

  it('should toggle expanded state when header is clicked', () => {
    // Arrange
    fixture.componentRef.setInput('workPackages', [sampleWp()]);
    fixture.detectChanges();
    expect(component.expanded()).toBe(false);

    // Act
    component.toggleExpanded();

    // Assert
    expect(component.expanded()).toBe(true);
  });

  it('should not emit editRequested when disabled', () => {
    // Arrange
    const wp = sampleWp();
    fixture.componentRef.setInput('workPackages', [wp]);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const spy = jest.fn();
    component.editRequested.subscribe(spy);

    // Act
    component.onEdit(new Event('click'), wp);

    // Assert
    expect(spy).not.toHaveBeenCalled();
  });

  it('should return status config for a known status', () => {
    // Arrange
    const wp = sampleWp();

    // Act
    const config = component.statusConfig(wp);

    // Assert
    expect(config).not.toBeNull();
  });

  it('should return null for an unknown status', () => {
    // Arrange
    const wp = { ...sampleWp(), status: 'NonExistent' as never };

    // Act
    const config = component.statusConfig(wp);

    // Assert
    expect(config).toBeNull();
  });
});
