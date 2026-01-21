import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent } from 'ng-mocks';

import { ProjectDistributorsGridComponent } from '../project-distributors-grid/project-distributors-grid.component';
import { ProjectDetailsComponent } from './project-details.component';
import { ProcurementProject } from "@hcworkspace/sxui/procurement-projects/model";

describe('ProjectDetailsComponent', () => {
  let component: ProjectDetailsComponent;
  let fixture: ComponentFixture<ProjectDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [ProjectDetailsComponent, MockComponent(ProjectDistributorsGridComponent)],
      providers: [
        provideZoneChangeDetection()
      ]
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

  it('should patch value for startDateControl, completionDateControl and disable them on input property changes', () => {
    const fixture = TestBed.createComponent(ProjectDetailsComponent);
    const component = fixture.componentInstance;

    const startDateControlSpy = spyOn(component.startDateControl, 'disable');
    const completionDateControlSpy = spyOn(component.completionDateControl, 'disable');

    component.ngOnChanges({
      projectDetails: {
        currentValue: {
          startDate: '2023-12-11',
          completionDate: '2023-12-30',
        },
        isFirstChange: () => true,
        firstChange: true,
        previousValue: null
      }
    });

    expect(component.startDateControl.value).toBe('2023-12-11');
    expect(component.completionDateControl.value).toBe('2023-12-30');

    expect(startDateControlSpy).toHaveBeenCalled();
    expect(completionDateControlSpy).toHaveBeenCalled();
  });

  it('should set showMore to false', () => {
    component.showMoreClick();
    expect(component.showMore).toBeFalse();
  });

  it('should get project description with ellipsis', () => {
    const description = 'Very long project description. '.repeat(10);
    component.projectDetails = { description } as ProcurementProject;
    const expected = description.substring(0, 115) + '...';
    expect(component.getProjectDescription()).toBe(expected);
  });

  it('should get project description without ellipsis', () => {
    const description = 'Project description. '.repeat(5);
    component.projectDetails = { description } as ProcurementProject;
    expect(component.getProjectDescription()).toBe(description);
  });
});
