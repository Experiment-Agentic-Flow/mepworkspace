import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { CxuiProjectsFacade } from '@hcworkspace/cxui/procurement-projects/data-access';
import { ProcurementProject } from '@hcworkspace/cxui/procurement-projects/model';
import { MockService } from 'ng-mocks';
import { MockComponent } from 'ng-mocks/dist/lib/mock-component/mock-component';
import { of } from 'rxjs';

import { CardComponent } from '../../../components/card/card.component';
import { ProjectDetailsComponent } from '../../../components/project-details/project-details.component';
import {
  ManageProcurementProjectAddressComponent,
} from './../../../components/manage-procurement-project-address/manage-procurement-project-address.component';
import {
  ManageProcurementProjectComponent,
} from './../../../components/manage-procurement-project/manage-procurement-project.component';
import { LandingPageComponent } from './landing-page.component';

describe('LandingPageComponent', () => {
  let component: LandingPageComponent;
  let fixture: ComponentFixture<LandingPageComponent>;
  const currentProject = {
    id: 'test123',
    name: 'test project',
    description: 'test description',
    license: { id: 'licenseId' },
    createdOn: '9/01/2022',
    createdBy: { firstName: '', lastName: '' },
    address: { text: 'Ionescu Crum street no.5', geometry: undefined },
    startDate: '15/01/2022',
    endDate: '30/01/2022',
    procurement: {
      estimator: 'estimator',
      projectManager: 'projectManager',
      internalProjectId: 'internalProjectId',
      accountProjectId: 'accountProjectId',
      suppliers: [],
    },
  };

  beforeEach(
    waitForAsync(() => {
      const projectsFacadeStub = MockService(CxuiProjectsFacade, {
        get selectedProject$() {
          return <any>of();
        },
        selectProject() {},
      });

      TestBed.configureTestingModule({
        declarations: [
          LandingPageComponent,
          MockComponent(ProjectDetailsComponent),
          MockComponent(CardComponent),
          MockComponent(ManageProcurementProjectAddressComponent),
          MockComponent(ManageProcurementProjectComponent),
        ],
        providers: [
          {
            provide: CxuiProjectsFacade,
            useFactory: () => projectsFacadeStub,
          },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(LandingPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set projectDetails for current project from state', () => {
      const projectsFacadeSub = TestBed.inject(CxuiProjectsFacade);

      spyOn(projectsFacadeSub, 'selectProject');
      spyOnProperty(projectsFacadeSub, 'selectedProject$').and.returnValue(of(currentProject));

      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;

      const functionSpy = spyOn(component, 'mapToProjectDetails');

      fixture.detectChanges();

      expect(component.projectDetails).not.toBeNull();
      expect(functionSpy).toHaveBeenCalledWith(currentProject);
    });

    it('should not call mapToProjectDetails when selected project is null', () => {
      const projectsFacadeSub = TestBed.inject(CxuiProjectsFacade);

      spyOn(projectsFacadeSub, 'selectProject');
      spyOnProperty(projectsFacadeSub, 'selectedProject$').and.returnValue(of(null));

      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;

      const functionSpy = spyOn(component, 'mapToProjectDetails');

      fixture.detectChanges();

      expect(component.projectDetails).not.toBeNull();
      expect(functionSpy).not.toHaveBeenCalled();
    });
  });

  describe('mapToProjectDetails', () => {
    it('should set projectDetails based on input param', () => {
      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;

      const procurementProject: ProcurementProject = {
        id: currentProject.id,
        name: currentProject.name,
        description: currentProject.description,
        startDate: currentProject.startDate,
        endDate: currentProject.endDate,
        completionDate: currentProject.endDate,
        createdOn: currentProject.createdOn,
        createdBy: `${currentProject.createdBy?.firstName} ${currentProject.createdBy?.lastName}`,
        address: currentProject.address,
        licenseId: currentProject.license.id,
        procurement: currentProject.procurement,
      };

      component.mapToProjectDetails(<any>currentProject);

      expect(component.projectDetails).toEqual(procurementProject);
    });

    it('should set projectDetails for input param with project.modifiedBy and project.address ', () => {
      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;

      const currentProjectUndefinedValues = {
        ...currentProject,
        modifiedBy: undefined,
        address: undefined,
        createdBy: undefined,
      };

      const procurementProject: ProcurementProject = {
        id: currentProject.id,
        name: currentProject.name,
        description: currentProject.description,
        startDate: currentProject.startDate,
        endDate: currentProject.endDate,
        completionDate: currentProject.endDate,
        createdOn: currentProject.createdOn,
        createdBy: 'undefined undefined',
        address: undefined,
        licenseId: currentProject.license.id,
        procurement: currentProject.procurement,
      };

      component.mapToProjectDetails(<any>currentProjectUndefinedValues);

      expect(component.projectDetails).toEqual(procurementProject);
    });

    it('should set projectDetails when procurement is null ', () => {
      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;

      const currentProjectUndefinedValues = {
        ...currentProject,
        modifiedBy: undefined,
        address: undefined,
        createdBy: undefined,
        procurement: undefined,
      };

      const procurementProject: ProcurementProject = {
        id: currentProject.id,
        name: currentProject.name,
        description: currentProject.description,
        startDate: currentProject.startDate,
        endDate: currentProject.endDate,
        completionDate: currentProject.endDate,
        createdOn: currentProject.createdOn,
        createdBy: 'undefined undefined',
        address: undefined,
        licenseId: currentProject.license.id,
        procurement: {
          estimator: '',
          projectManager: '',
          internalProjectId: '',
          accountProjectId: '',
          suppliers: [],
        },
      };

      component.mapToProjectDetails(<any>currentProjectUndefinedValues);

      expect(component.projectDetails).toEqual(procurementProject);
    });
  });

  describe('onCloseManageProjectPopup', () => {
    it('should set the hide the edit dialog and clear the project users', () => {
      const projectsFacadeSub = TestBed.inject(CxuiProjectsFacade);
      const clearSelectedProjectUsersSpy = spyOn(projectsFacadeSub, 'clearSelectedProjectUsers');

      const fixture = TestBed.createComponent(LandingPageComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onCloseManageProjectPopup();

      expect(component.isManageProjectPopUpVisible).toEqual(false);
      expect(clearSelectedProjectUsersSpy).toHaveBeenCalled();
    });
  });

  describe('onEditProjectClicked', () => {
    it('should show the edit dialog', () => {
      const fixture = TestBed.createComponent(LandingPageComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onEditProjectClicked();

      expect(component.isManageProjectPopUpVisible).toEqual(true);
    });
  });
});
