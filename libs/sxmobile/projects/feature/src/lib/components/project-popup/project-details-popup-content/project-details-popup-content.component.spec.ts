import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ProjectDetailsPopupContentComponent } from './project-details-popup-content.component';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';

const mockProject: ProcurementProject = {
  id: 'mock_id',
  projectName: 'mock project name',
  formattedAddress: 'mock address',
  createdAt: '2024-07-25T11:00:00Z',
  startDate: '2024-07-25T11:00:00Z',
};

describe('ProjectDetailsPopupContentComponent', () => {
  let component: ProjectDetailsPopupContentComponent;
  let fixture: ComponentFixture<ProjectDetailsPopupContentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProjectDetailsPopupContentComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectDetailsPopupContentComponent);
    component = fixture.componentInstance;
    component.project = mockProject;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
