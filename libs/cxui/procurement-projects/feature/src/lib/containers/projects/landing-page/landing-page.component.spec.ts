import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { CxuiProjectsFacade } from '@hcworkspace/cxui/procurement-projects/data-access';
import { ProjectDetailsModel } from '@hcworkspace/cxui/procurement-projects/model';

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
    name: 'tst project',
    createdOn: '9/01/2022',
    createdBy: { firstName: '', lastName: '' },
    address: { text: 'Ionescu Crum street no.5' },
    startDate: '15/01/2022',
    endDate: '30/01/2022',
  };
  const anotherProject = {
    id: 'test',
    name: 'tst project',
    createdOn: '9/01/2022',
    createdBy: { firstName: '', lastName: '' },
    address: { text: 'Ionescu Crum street no.5' },
    startDate: '15/01/2022',
    endDate: '30/01/2022',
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

      const expectedProjectDetailsModel: ProjectDetailsModel = {
        id: currentProject.id,
        name: currentProject.name,
        startDate: currentProject.startDate,
        completionDate: currentProject.endDate,
        createdOn: currentProject.createdOn,
        createdBy: `${currentProject.createdBy?.firstName} ${currentProject.createdBy?.lastName}`,
        address: currentProject.address.text,
      };

      component.mapToProjectDetails(<any>currentProject);

      expect(component.projectDetails).toEqual(expectedProjectDetailsModel);
    });

    it('should set projectDetails for input param with project.modifiedBy and project.address ', () => {
      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;

      const currentProjectUndefinedValues = {
        id: 'test123',
        name: 'tst project',
        createdOn: '9/01/2022',
        modifiedBy: undefined,
        address: undefined,
        startDate: '15/01/2022',
        endDate: '30/01/2022',
      };

      const expectedProjectDetailsModel: ProjectDetailsModel = {
        id: currentProject.id,
        name: currentProject.name,
        startDate: currentProject.startDate,
        completionDate: currentProject.endDate,
        createdOn: currentProject.createdOn,
        createdBy: 'undefined undefined',
        address: undefined,
      };

      component.mapToProjectDetails(<any>currentProjectUndefinedValues);

      expect(component.projectDetails).toEqual(expectedProjectDetailsModel);
    });
  });
});
