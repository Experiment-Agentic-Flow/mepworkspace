import { ScrollingModule } from '@angular/cdk/scrolling';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ManageProjectComponent } from '@hcworkspace/shared/platform/projects/feature';
import { ProjectResponse, ProjectStatus } from '@hcworkspace/shared/platform/projects/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, Subject, of } from 'rxjs';
import { SetProjectComponent } from './set-project.component';

describe('SetProjectComponent', () => {
  let component: SetProjectComponent;
  let fixture: ComponentFixture<SetProjectComponent>;
  let projectsFacade: ProjectsFacade;
  let estimatesFacade: EstimatesFacade;
  let router: Router;

  beforeEach(async () => {
    router = MockService(Router);
    spyOnAllFunctions(router);

    projectsFacade = MockService(ProjectsFacade, {
      allUserProjects$: EMPTY,
      projectStatus$: EMPTY,
      selectedProjectId$: EMPTY,
    });
    spyOnAllFunctions(projectsFacade);

    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimate$: EMPTY,
    });
    spyOnAllFunctions(estimatesFacade);

    await TestBed.configureTestingModule({
      declarations: [SetProjectComponent, MockComponent(ManageProjectComponent), MockComponent(DxPopupComponent)],
      imports: [
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        ScrollingModule,
        FormsModule,
      ],
      providers: [
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: Router, useValue: router },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(SetProjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('onCloseCreateProjectModal', () => {
    it(`should close the 'Create New Project' modal`, () => {
      createComponent();

      const onCloseEmitterSpy = jest.spyOn(component.onClose, 'next');

      component.onCloseCreateProjectModal();

      expect(onCloseEmitterSpy).toHaveBeenCalled();
    });
  });

  describe('cancel', () => {
    it(`should close the 'Select Existing Project' modal and disable the 'Select Project' button`, () => {
      const projectsList = [
        {
          id: 'project-id-1',
          name: 'project-name-1',
        },
        {
          id: 'project-id-1-1',
          name: 'project-name-1-1',
        },
        {
          id: 'project-id-2',
          name: 'project-name-2',
        },
      ] as ProjectResponse[];
      projectsFacade.allUserProjects$ = of(projectsList);

      createComponent();

      const onCloseEmitterSpy = jest.spyOn(component.onClose, 'next');

      component.cancel();

      expect(onCloseEmitterSpy).toHaveBeenCalled();
      expect(component.isSelectProjectButtonEnabled).toEqual(false);
      expect(component.selectedExistingProjectId).toEqual('');
      expect(component.filteredProjects).toEqual(projectsList);
    });
  });

  describe('handleProjectSearch', () => {
    it('should filter the projects list based on the input', () => {
      const filterText = 'project-name-1';
      const projectsList = [
        {
          id: 'project-id-1',
          name: 'project-name-1',
        },
        {
          id: 'project-id-1-1',
          name: 'project-name-1-1',
        },
        {
          id: 'project-id-2',
          name: 'project-name-2',
        },
      ] as ProjectResponse[];
      projectsFacade.allUserProjects$ = of(projectsList);

      createComponent();

      component.handleProjectSearch(filterText);
      fixture.detectChanges();

      expect(component.filteredProjects).toEqual([
        {
          id: 'project-id-1',
          name: 'project-name-1',
        },
        {
          id: 'project-id-1-1',
          name: 'project-name-1-1',
        },
      ] as ProjectResponse[]);
    });
  });

  describe('onContentReady', () => {
    it('should let the the content from popup to be scrollable', () => {
      createComponent();

      component.projectMode = 'select';
      fixture.detectChanges();
      const popup = fixture.debugElement.query(By.css('#select-existing-project-popup-id'))
        .componentInstance as DxPopupComponent;
      const contentElement = {
        onmousewheel: null,
      };
      const args = {
        component: { content: () => contentElement },
        element: { id: 'select-existing-project-popup-id' },
      };
      const e = {
        stopPropagation: jest.fn().mockImplementation(() => {}),
      };

      popup.onContentReady.emit(args);
      contentElement.onmousewheel(e);

      expect(e.stopPropagation).toHaveBeenCalled();
    });
  });

  describe('selectProjectFromList', () => {
    it(`should take the project id and enable the 'Select Project' button when click on a project`, () => {
      const projectId = 'project-id';

      createComponent();

      component.selectProjectFromList(projectId);

      expect(component.isSelectProjectButtonEnabled).toEqual(true);
      expect(component.selectedExistingProjectId).toEqual(projectId);
    });

    it(`should NOT take the project id and NOT enable the 'Select Project' button when click on a project if the project id is not defined`, () => {
      const projectId = null;

      createComponent();

      component.selectProjectFromList(projectId);

      expect(component.isSelectProjectButtonEnabled).toEqual(false);
      expect(component.selectedExistingProjectId).toEqual('');
    });
  });

  describe('selectProject', () => {
    it('should edit the new estimate with the project id after a project has been selected', () => {
      const estimate = { id: 'estimate-id', projectId: 'project-id' } as Estimate;
      estimatesFacade.selectedEstimate$ = of(estimate);

      createComponent();

      component.selectedExistingProjectId = 'project-id-new';

      component.selectProject();

      expect(projectsFacade.selectProject).toHaveBeenCalledWith('project-id-new');
      expect(estimatesFacade.updateSelectedEstimate).toHaveBeenCalledWith({
        id: estimate.id,
        projectId: 'project-id-new',
      } as Estimate);
    });
  });

  it(`should call estimatesFacade.updateSelectedEstimate when project was successfully created`, () => {
    const estimate = { id: 'estimate-id', projectId: null } as Estimate;
    const projectStatusSubject = new Subject<ProjectStatus>();
    const selectedProjectIdSubject = new Subject<string>();
    const selectedEstimateSubject = new Subject<Estimate>();
    projectsFacade.projectStatus$ = projectStatusSubject.asObservable();
    projectsFacade.selectedProjectId$ = selectedProjectIdSubject.asObservable();
    estimatesFacade.selectedEstimate$ = selectedEstimateSubject.asObservable();

    createComponent();

    projectStatusSubject.next(ProjectStatus.CreateProjectPending);
    selectedProjectIdSubject.next('selected-project-id');
    selectedEstimateSubject.next(estimate);

    expect(estimatesFacade.updateSelectedEstimate).not.toHaveBeenCalledWith(estimate);

    projectStatusSubject.next(ProjectStatus.CreateProjectSuccess);

    expect(estimatesFacade.updateSelectedEstimate).toHaveBeenCalledWith({
      id: 'estimate-id',
      projectId: 'selected-project-id',
    } as Estimate);
  });

  it('should load the projects just one time', () => {
    createComponent();

    expect(projectsFacade.loadCustomerProjects).toHaveBeenCalledTimes(1);
  });
});
