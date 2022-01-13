import { ProjectDistributorsGridComponent } from './../project-distributors-grid/project-distributors-grid.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ProjectDetailsComponent } from './project-details.component';
import { MockComponent } from 'ng-mocks';

describe('ProjectDetailsComponent', () => {
  let component: ProjectDetailsComponent;
  let fixture: ComponentFixture<ProjectDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ProjectDetailsComponent, MockComponent(ProjectDistributorsGridComponent)],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get projectsDetails in ngOnInit ', () => {
    expect(component.projectDetails).not.toBeNull();
  });
});
