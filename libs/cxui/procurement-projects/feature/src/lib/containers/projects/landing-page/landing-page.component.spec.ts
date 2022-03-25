import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { CxuiProjectsFacade } from '@hcworkspace/cxui/procurement-projects/data-access';
import { ProcurementProject } from '@hcworkspace/cxui/procurement-projects/model';
import { MockService } from 'ng-mocks';
import { MockComponent } from 'ng-mocks/dist/lib/mock-component/mock-component';
import { of } from 'rxjs';

import { CardComponent } from '../../../components/card/card.component';
import { ProjectDetailsComponent } from '../../../components/project-details/project-details.component';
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
    address: { text: 'Ionescu Crum street no.5' },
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

      const activatedRouteMock = <any>{
        paramMap: of({
          get() {},
        }),
      };

      TestBed.configureTestingModule({
        declarations: [LandingPageComponent, MockComponent(ProjectDetailsComponent), MockComponent(CardComponent)],
        providers: [
          { provide: ActivatedRoute, useValue: activatedRouteMock },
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
    it('should get paramMap from route', () => {
      const activatedRouteSub = <any>TestBed.inject(ActivatedRoute);
      activatedRouteSub.paramMap = <any>of({
        get(param) {
          return 'test';
        },
      });

      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.projectId).toBe('test');
    });

    it('should set projectDetails for current project from route ', () => {
      const activatedRouteSub = <any>TestBed.inject(ActivatedRoute);
      activatedRouteSub.paramMap = <any>of({
        get(param) {
          return 'test123';
        },
      });
      const projectsFacadeSub = TestBed.inject(CxuiProjectsFacade);

      spyOn(projectsFacadeSub, 'selectProject');
      spyOnProperty(projectsFacadeSub, 'selectedProject$').and.returnValue(of(currentProject));

      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;

      const functionSpy = spyOn(component, 'mapToProjectDetails');

      fixture.detectChanges();

      expect(component.projectId).toBe('test123');
      expect(component.projectDetails).not.toBeNull();
      expect(functionSpy).toHaveBeenCalledWith(currentProject);
    });

    it('should not call mapToProjectDetails when selected project is null', () => {
      const activatedRouteSub = <any>TestBed.inject(ActivatedRoute);
      activatedRouteSub.paramMap = <any>of({
        get(param) {
          return 'test123';
        },
      });
      const projectsFacadeSub = TestBed.inject(CxuiProjectsFacade);

      spyOn(projectsFacadeSub, 'selectProject');
      spyOnProperty(projectsFacadeSub, 'selectedProject$').and.returnValue(of(null));

      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;

      const functionSpy = spyOn(component, 'mapToProjectDetails');

      fixture.detectChanges();

      expect(component.projectId).toBe('test123');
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
        address: currentProject.address.text,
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
        createdBy: undefined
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
        procurement: undefined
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
          suppliers: []
        },
      };

      component.mapToProjectDetails(<any>currentProjectUndefinedValues);

      expect(component.projectDetails).toEqual(procurementProject);
    });
  });
});
