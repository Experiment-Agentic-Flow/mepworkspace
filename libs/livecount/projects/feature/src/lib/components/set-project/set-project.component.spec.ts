import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ManageProjectComponent } from '@hcworkspace/shared/platform/projects/feature';
import { ProjectResponse, ProjectStatus } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupComponent, DxPopupModule } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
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
      declarations: [SetProjectComponent, MockComponent(ManageProjectComponent)],
      imports: [RouterTestingModule, TranslocoTestingModule, DxPopupModule, ScrollingModule, FormsModule],
      providers: [
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: Router, useValue: router },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SetProjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('createNew', () => {
    it(`should open the 'Create New Project' modal`, () => {
      component.createNew();

      expect(component.isSelectProjectPopupVisible).toEqual(false);
      expect(component.isCreateNewPopupVisible).toEqual(true);
    });
  });

  describe('onCloseCreateProjectModal', () => {
    it(`should close the 'Create New Project' modal`, () => {
      const event = false;

      component.onCloseCreateProjectModal(event);

      expect(component.isSelectProjectPopupVisible).toEqual(true);
      expect(component.isSelectExistingProjectPopupVisible).toEqual(false);
    });
  });

  describe('selectExisting', () => {
    it(`should open the 'Select Existing Project' modal`, () => {
      component.selectExisting();

      expect(component.isSelectProjectPopupVisible).toEqual(false);
      expect(component.isSelectExistingProjectPopupVisible).toEqual(true);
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

      fixture = TestBed.createComponent(SetProjectComponent);
      component = fixture.componentInstance;
      component.cancel();

      expect(component.isSelectProjectPopupVisible).toEqual(true);
      expect(component.isSelectExistingProjectPopupVisible).toEqual(false);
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

      fixture = TestBed.createComponent(SetProjectComponent);
      component = fixture.componentInstance;
      component.handleProjectSearch(filterText);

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
      component.isSelectExistingProjectPopupVisible = true;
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
        stopPropagation: jasmine.createSpy(),
      };

      popup.onContentReady.emit(args);
      contentElement.onmousewheel(e);

      expect(e.stopPropagation).toHaveBeenCalled();
    });
  });

  describe('selectProjectFromList', () => {
    it(`should take the project id and enable the 'Select Project' button when click on a project`, () => {
      const projectId = 'project-id';

      component.selectProjectFromList(projectId);

      expect(component.isSelectProjectButtonEnabled).toEqual(true);
      expect(component.selectedExistingProjectId).toEqual(projectId);
    });

    it(`should NOT take the project id and NOT enable the 'Select Project' button when click on a project if the project id is not defined`, () => {
      const projectId = null;

      component.selectProjectFromList(projectId);

      expect(component.isSelectProjectButtonEnabled).toEqual(false);
      expect(component.selectedExistingProjectId).toEqual('');
    });
  });

  describe('selectProject', () => {
    it('should redirect to drawings page and edit the new estimate with the project id', () => {
      const estimate = { id: 'estimate-id', projectId: null } as Estimate;
      estimatesFacade.selectedEstimate$ = of(estimate);

      fixture = TestBed.createComponent(SetProjectComponent);
      component = fixture.componentInstance;

      component.selectProject();

      expect(estimatesFacade.editEstimate).toHaveBeenCalledWith(estimate);
      expect(router.navigate).toHaveBeenCalledWith(['drawings']);
    });
  });

  it(`should redirect to drawings page when click in 'Create' button and project was successfully created`, () => {
    const estimate = { id: 'estimate-id', projectId: null } as Estimate;
    const projectStatusSubject = new Subject<ProjectStatus>();
    const selectedProjectIdSubject = new Subject<string>();
    const selectedEstimateSubject = new Subject<Estimate>();
    projectsFacade.projectStatus$ = projectStatusSubject.asObservable();
    projectsFacade.selectedProjectId$ = selectedProjectIdSubject.asObservable();
    estimatesFacade.selectedEstimate$ = selectedEstimateSubject.asObservable();

    fixture = TestBed.createComponent(SetProjectComponent);
    component = fixture.componentInstance;

    projectStatusSubject.next(ProjectStatus.CreateProjectPending);
    selectedProjectIdSubject.next('selected-project-id');
    selectedEstimateSubject.next(estimate);

    expect(estimatesFacade.editEstimate).not.toHaveBeenCalledWith(estimate);
    expect(router.navigate).not.toHaveBeenCalledWith(['drawings']);

    projectStatusSubject.next(ProjectStatus.CreateProjectSuccess);

    expect(estimatesFacade.editEstimate).toHaveBeenCalledWith(estimate);
    expect(router.navigate).toHaveBeenCalledWith(['drawings']);
  });

  it('should load the projects just one time', () => {
    expect(projectsFacade.loadCustomerProjects).toHaveBeenCalledTimes(1);
  });
});
