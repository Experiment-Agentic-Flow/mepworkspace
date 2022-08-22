import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { BomService, projects-desktop-betaProjectsFacade } from '@hcworkspace/projects-desktop-beta/ui/data-access';
import { ProcurementProject } from '@hcworkspace/projects-desktop-beta/ui/model';
import { TranslocoService } from '@ngneat/transloco';
import { MockService, MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { using } from 'jasmine-test-cases';

import { CardComponent } from '../../../components/card/card.component';
import { ManageProcurementProjectAddressComponent } from '../../../components/manage-procurement-project-address/manage-procurement-project-address.component';
import { ManageProcurementProjectComponent } from '../../../components/manage-procurement-project/manage-procurement-project.component';
import { ProjectDetailsComponent } from '../../../components/project-details/project-details.component';
import { LandingPageComponent } from './landing-page.component';

describe('LandingPageComponent', () => {
  let component: LandingPageComponent;
  let fixture: ComponentFixture<LandingPageComponent>;
  let bomServiceStub: BomService;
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
      const projectsFacadeStub = MockService(projects-desktop-betaProjectsFacade, {
        get selectedProject$() {
          return <any>of();
        },
        selectProject() {},
      });
      bomServiceStub = <any>{
        getBomsCount() {
          return of();
        },
      };
      const translocoServiceStub: TranslocoService = <any>{
        translate() {},
        config: {
          availableLangs: ['en-GB', 'en-US'],
          defaultLang: 'en-US',
          reRenderOnLangChange: false,
        },
        langChanges$: of(),
      };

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
            provide: projects-desktop-betaProjectsFacade,
            useFactory: () => projectsFacadeStub,
          },
          { provide: BomService, useFactory: () => bomServiceStub },
          { provide: TranslocoService, useFactory: () => translocoServiceStub },
        ],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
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
      const projectsFacadeSub = TestBed.inject(projects-desktop-betaProjectsFacade);

      spyOn(projectsFacadeSub, 'selectProject');
      spyOnProperty(projectsFacadeSub, 'selectedProject$').and.returnValue(of(currentProject as any));

      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;

      const functionSpy = spyOn(component, 'mapToProjectDetails');

      fixture.detectChanges();

      expect(component.projectDetails).not.toBeNull();
      expect(functionSpy).toHaveBeenCalledWith(currentProject as any);
    });

    using
      .cases([null], [undefined])
      .it('should not call mapToProjectDetails when selected project is null', (value) => {
        const projectsFacadeSub = TestBed.inject(projects-desktop-betaProjectsFacade);

        spyOn(projectsFacadeSub, 'selectProject');
        spyOnProperty(projectsFacadeSub, 'selectedProject$').and.returnValue(of(value));

        fixture = TestBed.createComponent(LandingPageComponent);
        component = fixture.componentInstance;

        const functionSpy = spyOn(component, 'mapToProjectDetails');

        fixture.detectChanges();

        expect(component.projectDetails).not.toBeNull();
        expect(functionSpy).not.toHaveBeenCalled();
      });

    it('should set totalsText in BOM card for 0 or more then 1 BOMS', () => {
      const translocoServiceStub = TestBed.inject(TranslocoService);
      const testCases = [{ count: 0 }, { count: 6 }];
      const projectsFacadeSub = TestBed.inject(projects-desktop-betaProjectsFacade);
      const service = TestBed.inject(BomService);
      spyOn(projectsFacadeSub, 'selectProject');
      spyOnProperty(projectsFacadeSub, 'selectedProject$').and.returnValue(of(currentProject as any));
      spyOn(translocoServiceStub, 'translate').and.returnValue('BOMS');
      testCases.forEach((test) => {
        service.getBomsCount = jasmine.createSpy('getBomsCount').and.returnValue(of(test.count));

        fixture = TestBed.createComponent(LandingPageComponent);
        component = fixture.componentInstance;

        fixture.detectChanges();

        expect(component.bomsCardModel).not.toBeNull();
        expect(component.bomsCardModel.totalsText).toEqual(`${test.count} BOMS`);
      });
    });

    it('should set totalsText in BOM card for 1 BOM', () => {
      const projectsFacadeSub = TestBed.inject(projects-desktop-betaProjectsFacade);
      const service = TestBed.inject(BomService);
      const translocoServiceStub = TestBed.inject(TranslocoService);
      spyOn(projectsFacadeSub, 'selectProject');
      spyOnProperty(projectsFacadeSub, 'selectedProject$').and.returnValue(of(currentProject as any));
      spyOn(translocoServiceStub, 'translate').and.returnValue('BOM');
      service.getBomsCount = jasmine.createSpy('getBomsCount').and.returnValue(of(1));

      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.bomsCardModel).not.toBeNull();
      expect(component.bomsCardModel.totalsText).toEqual('1 BOM');
    });

    it('should create bomsCard component', () => {
      expect(component.bomsCardModel).toBeTruthy();
      expect(component.bomsCardModel).toEqual({ title: "procurementProjects.boms", image: "bom", totalsText: "" })
    });

    it('should create ordersCard component', () => {
      expect(component.ordersCardModel).toBeTruthy();
      expect(component.ordersCardModel).toEqual({ title: "procurementProjects.orders", image: "orders", totalsText: "" })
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
      const projectsFacadeSub = TestBed.inject(projects-desktop-betaProjectsFacade);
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
