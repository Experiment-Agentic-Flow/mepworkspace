import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { NgSelectComponent } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { SelectProjectComponent } from './select-project.component';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('SelectProjectOptionComponent', () => {
  let component: SelectProjectComponent;
  let fixture: ComponentFixture<SelectProjectComponent>;

  beforeEach(async () => {
    const projectsFacade = MockService(ProjectsFacade);
    projectsFacade.allUserProjects$ = of([
      { id: 'id-1', name: 'Westminster Building' },
      { id: 'id-2', name: 'Project' },
    ] as ProjectResponse[]);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      declarations: [SelectProjectComponent, MockComponent(NgSelectComponent)],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      providers: [
        { provide: ProjectsFacade, useFactory: () => projectsFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectProjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should sort projects alphabetically by name', () => {
    const expectedProjects = [
      { id: 'id-2', name: 'Project' },
      { id: 'id-1', name: 'Westminster Building' },
    ] as ProjectResponse[];

    const fixture = TestBed.createComponent(SelectProjectComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.projects).not.toBeNull();
    expect(component.projects).toEqual(expectedProjects);
  });

  describe('onSelectionChanged', () => {
    it('should emit a selectionChanged event if the selection was changed', () => {
      const event = { id: 'id', name: 'Project' };
      const spy = jest.spyOn(component.selectionChanged, 'emit');

      component.onSelectionChanged(event);

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onCreateNewProjectOptionClicked', () => {
    it('should emit a newProjectOptionClicked event if the create new project button was clicked', () => {
      const spy = jest.spyOn(component.newProjectOptionClicked, 'emit');

      component.onCreateNewProjectOptionClicked();

      expect(spy).toHaveBeenCalled();
    });

    it('should close the dropdown when create new project button was clicked', () => {
      jest.spyOn(component.projectSelector, 'close');

      component.onCreateNewProjectOptionClicked();

      expect(component.projectSelector.close).toHaveBeenCalledTimes(1);
    });
  });
});
