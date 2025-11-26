import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectsComponent } from './projects.component';

describe('ProjectsComponent', () => {
  let component: ProjectsComponent;
  let fixture: ComponentFixture<ProjectsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectsComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display projects', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.projects-grid')).toBeTruthy();
  });

  it('should get correct status color', () => {
    expect(component.getStatusColor('In Progress')).toBe('primary');
    expect(component.getStatusColor('Planning')).toBe('warning');
    expect(component.getStatusColor('Completed')).toBe('success');
  });
});

