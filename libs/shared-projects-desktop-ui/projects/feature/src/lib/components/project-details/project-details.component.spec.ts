import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { ProjectDetailsComponent } from './project-details.component';

describe('ProjectDetailsComponent', () => {
  let component: ProjectDetailsComponent;
  let fixture: ComponentFixture<ProjectDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ProjectDetailsComponent],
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

  it('should emit an event on onEditClicked', () => {
    const fixture = TestBed.createComponent(ProjectDetailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const emitSpy = spyOn(component.editProjectClicked, 'emit');

    component.onEditClicked();

    expect(emitSpy).toHaveBeenCalled();
  });
});
