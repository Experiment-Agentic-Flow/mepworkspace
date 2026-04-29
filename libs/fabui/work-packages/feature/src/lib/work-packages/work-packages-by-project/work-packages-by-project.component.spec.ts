import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { describe, expect, it, beforeEach } from '@jest/globals';
import { BehaviorSubject } from 'rxjs';
import { WorkPackagesByProjectComponent } from './work-packages-by-project.component';

describe('WorkPackagesByProjectComponent', () => {
  let fixture: ComponentFixture<WorkPackagesByProjectComponent>;
  let component: WorkPackagesByProjectComponent;
  let paramMapSubject: BehaviorSubject<ReturnType<typeof convertToParamMap>>;

  beforeEach(async () => {
    paramMapSubject = new BehaviorSubject(convertToParamMap({ projectId: 'project-123' }));

    await TestBed.configureTestingModule({
      imports: [WorkPackagesByProjectComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: paramMapSubject.asObservable(),
            snapshot: { paramMap: convertToParamMap({ projectId: 'project-123' }) },
          },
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

  it('should expose project id from route params as reactive signal', () => {
    expect(component.projectId()).toBe('project-123');
  });

  it('should update project id when route params change', () => {
    expect(component.projectId()).toBe('project-123');
    paramMapSubject.next(convertToParamMap({ projectId: 'project-456' }));
    expect(component.projectId()).toBe('project-456');
  });

  it('should render project id in placeholder text', () => {
    const content = fixture.nativeElement.textContent;
    expect(content).toContain('Work Packages by Project');
    expect(content).toContain('project-123');
  });

  it('should return empty string when project id is missing', () => {
    paramMapSubject.next(convertToParamMap({}));
    expect(component.projectId()).toBe('');
  });
}
