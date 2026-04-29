import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { describe, expect, it, beforeEach } from '@jest/globals';
import { WorkPackagesByProjectComponent } from './work-packages-by-project.component';

describe('WorkPackagesByProjectComponent', () => {
  let fixture: ComponentFixture<WorkPackagesByProjectComponent>;
  let component: WorkPackagesByProjectComponent;
  let routeMock: { snapshot: { paramMap: ReturnType<typeof convertToParamMap> } };

  beforeEach(async () => {
    routeMock = {
      snapshot: {
        paramMap: convertToParamMap({ projectId: 'project-123' }),
      },
    };

    await TestBed.configureTestingModule({
      imports: [WorkPackagesByProjectComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: routeMock,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkPackagesByProjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose project id from route params', () => {
    expect(component.projectId).toBe('project-123');
  });

  it('should render project id in placeholder text', () => {
    const content = fixture.nativeElement.textContent;
    expect(content).toContain('Work packages by project works!');
    expect(content).toContain('project-123');
  });

  it('should return empty string when project id is missing', () => {
    routeMock.snapshot.paramMap = convertToParamMap({});

    expect(component.projectId).toBe('');
  });
});
