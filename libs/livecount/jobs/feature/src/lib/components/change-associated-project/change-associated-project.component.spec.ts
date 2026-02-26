import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ManageProjectComponent, SelectProjectComponent } from '@hcworkspace/shared/platform/projects/feature';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ChangeAssociatedProjectComponent } from './change-associated-project.component';

describe('ChangeAssociatedProjectComponent', () => {
  let component: ChangeAssociatedProjectComponent;
  let fixture: ComponentFixture<ChangeAssociatedProjectComponent>;
  let estimatesFacade: EstimatesFacade;
  let projectsFacade: ProjectsFacade;
  let router: Router;

  beforeEach(async () => {
    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimate$: EMPTY,
    });
    spyOnAllFunctions(estimatesFacade);

    projectsFacade = MockService(ProjectsFacade, {
      selectedProject$: EMPTY,
    });
    spyOnAllFunctions(projectsFacade);

    router = MockService(Router);
    spyOnAllFunctions(router);

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        ChangeAssociatedProjectComponent,
        MockComponent(DxPopupComponent),
        MockComponent(SelectProjectComponent),
        MockComponent(ManageProjectComponent),
      ],
      providers: [
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: ProjectsFacade, useValue: projectsFacade },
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
    fixture = TestBed.createComponent(ChangeAssociatedProjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('onSelectionChanged', () => {
    it('should set the selected project with the chosen project', () => {
      projectsFacade.selectedProject$ = of({ id: 'initial-project-id' } as ProjectResponse);
      const chosenProject = { id: 'chosen-project-id' } as ProjectResponse;

      createComponent().onSelectionChanged(chosenProject);

      expect(component.selectedProject).toBe(chosenProject);
    });
  });

  describe('onCreateNewProjectOptionClicked', () => {
    it('should set creatingNewProject to true', () => {
      createComponent().onCreateNewProjectOptionClicked();

      expect(component.creatingNewProject).toBeTrue();
    });
  });

  describe('onCloseCreateProjectModal', () => {
    it('should close the modal and not edit the selected estimate', () => {
      const event = {};

      createComponent();
      jest.spyOn(component, 'onClose').mockImplementation(() => {});

      component.onCloseCreateProjectModal(event);

      expect(component.creatingNewProject).toBeFalse();
      expect(estimatesFacade.updateSelectedEstimate).not.toHaveBeenCalled();
      expect(component.onClose).toHaveBeenCalled();
    });

    it('should close the modal and edit the selected estimate', () => {
      estimatesFacade.selectedEstimate$ = of({ id: 'selected-estimate-id' } as Estimate);
      const event = { createdProjectId: 'created-project-id' };

      createComponent();
      jest.spyOn(component, 'onClose').mockImplementation(() => {});

      component.onCloseCreateProjectModal(event);

      expect(component.creatingNewProject).toBeFalse();
      expect(estimatesFacade.updateSelectedEstimate).toHaveBeenCalledWith({
        id: 'selected-estimate-id',
        projectId: 'created-project-id',
      } as Estimate);
      expect(component.onClose).toHaveBeenCalled();
    });
  });

  describe('onClose()', () => {
    it('should remove outlet route', () => {
      createComponent().onClose();

      expect(router.navigate).toHaveBeenCalledExactlyOnceWith([{ outlets: { aux: null } }]);
    });
  });

  describe('onSave()', () => {
    it('should edit the selected estimate with the selected project id', () => {
      projectsFacade.selectedProject$ = of({ id: 'selected-project-id' } as ProjectResponse);
      estimatesFacade.selectedEstimate$ = of({
        id: 'selected-estimate-id',
        projectId: 'estimate-project-id',
      } as Estimate);

      createComponent();
      jest.spyOn(component, 'onClose').mockImplementation(() => {});

      component.onSave();

      expect(estimatesFacade.updateSelectedEstimate).toHaveBeenCalledWith({
        id: 'selected-estimate-id',
        projectId: 'selected-project-id',
      } as Estimate);
      expect(component.onClose).toHaveBeenCalled();
    });
  });
});
