import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { ProjectDetailsModel } from '@hcworkspace/cxui/procurement-projects/model';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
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
    modifiedBy: { firstName: '', lastName: '' },
    address: { text: 'Ionescu Crum street no.5' },
    startDate: '15/01/2022',
    endDate: '30/01/2022',
  };
  const anotherProject = {
    id: 'test',
    name: 'tst project',
    createdOn: '9/01/2022',
    modifiedBy: { firstName: '', lastName: '' },
    address: { text: 'Ionescu Crum street no.5' },
    startDate: '15/01/2022',
    endDate: '30/01/2022',
  };

  beforeEach(
    waitForAsync(() => {
      const projectsFacadeStub = <any>{
        get allUserProjects$() {
          return of();
        },
        get isLoaded$() {
          return of();
        },
      };

      const activatedRouteMock = <any>{
        paramMap: of({
          get() {},
        }),
      };

      TestBed.configureTestingModule({
        declarations: [LandingPageComponent, MockComponent(ProjectDetailsComponent), MockComponent(CardComponent)],
        providers: [
          { provide: ActivatedRoute, useValue: activatedRouteMock },
          { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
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
      const projectsFacadeSub = TestBed.inject(ProjectsFacade);

      spyOnProperty(projectsFacadeSub, 'isLoaded$').and.returnValue(of(true));
      spyOnProperty(projectsFacadeSub, 'allUserProjects$').and.returnValue(of([currentProject, anotherProject]));

      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;

      const functionSpy = spyOn(component, 'mapToProjectDetails');

      fixture.detectChanges();
      component.ngOnInit();

      expect(component.projectId).toBe('test123');
      expect(component.projectDetails).not.toBeNull();
      expect(functionSpy).toHaveBeenCalledWith(currentProject);
    });

    it('should not call mapToProjectDetails when current projectId wrong(not in all projects list) ', () => {
      const activatedRouteSub = <any>TestBed.inject(ActivatedRoute);
      activatedRouteSub.paramMap = <any>of({
        get(param) {
          return 'test123NotInList';
        },
      });
      const projectsFacadeSub = TestBed.inject(ProjectsFacade);

      spyOnProperty(projectsFacadeSub, 'isLoaded$').and.returnValue(of(true));
      spyOnProperty(projectsFacadeSub, 'allUserProjects$').and.returnValue(of([currentProject, anotherProject]));

      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;

      const functionSpy = spyOn(component, 'mapToProjectDetails');

      fixture.detectChanges();
      component.ngOnInit();

      expect(component.projectId).toBe('test123NotInList');
      expect(functionSpy).toHaveBeenCalledWith(undefined);
    });
  });

  describe('mapToProjectDetails', () => {
    it('should not set projectDetails when input param is undefined', () => {
      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;

      component.mapToProjectDetails(undefined);

      expect(component.projectDetails).toBeUndefined();
    });

    it('should set projectDetails based on input param', () => {
      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;

      const expectedProjectDetailsModel: ProjectDetailsModel = {
        id: currentProject.id,
        name: currentProject.name,
        startDate: currentProject.startDate,
        completionDate: currentProject.endDate,
        createdOn: currentProject.createdOn,
        createdBy: currentProject.modifiedBy.firstName + ' ' + currentProject.modifiedBy.lastName,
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
