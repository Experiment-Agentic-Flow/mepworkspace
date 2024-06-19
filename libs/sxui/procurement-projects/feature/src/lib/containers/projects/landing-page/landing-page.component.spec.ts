import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { ProcurementProject, BomModel, Paginated } from '@hcworkspace/sxui/procurement-projects/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService, MockComponent } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { using } from 'jasmine-test-cases';

import { ManageProcurementProjectComponent } from '../../../components/manage-procurement-project/manage-procurement-project.component';
import { ProjectDetailsComponent } from '../../../components/project-details/project-details.component';
import { LandingPageComponent } from './landing-page.component';
import { StateService } from '../../../application-services/state.service';
import { OrderStatusEnum, OrderSummaryResponse, ProcurementPage } from '@hcworkspace/sxui/orders/model';
import { AddressResponse } from '@hcworkspace/shared/platform/projects/model';
import { BomsService } from '@hcworkspace/sxui/procurement-projects/feature';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';

describe('LandingPageComponent', () => {
  let component: LandingPageComponent;
  let fixture: ComponentFixture<LandingPageComponent>;
  let currentProject: any;
  let mockOrderSummary1, mockOrderSummary2: OrderSummaryResponse;
  let mockOrderSummaries: ProcurementPage<OrderSummaryResponse>;
  let mockBom1: BomModel;
  let mockBoms: Paginated<BomModel>;

  beforeEach(
    waitForAsync(() => {
      mockBom1 = {
        id: '1',
        name: 'test BOM',
        description: 'Description of the test BOM',
        applicationName: 'MEP',
        createDate: new Date(),
        createdBy: 'John',
        lastUpdatedDate: new Date(),
        projectId: 'id',
      } as BomModel;

      mockBoms = {
        itemCount: 1,
        items: [
          mockBom1
      ] as BomModel[],
        pageNumber: 1,
        pageSize: 1,
        totalItems: 1,
        totalPages: 1
      } as Paginated<BomModel>;

      currentProject = {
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
          erpJobCode: 'erpJobCode'
        },
      };

      mockOrderSummary1 = {
        id: 'id-1',
        number: 'number-1',
        supplier: 'supplier-1',
        projectId: 'projectId-1',
        projectName: 'projectName-1',
        bomId: 'bomId-1',
        bomName: 'bomName-1',
        requiredByDate: new Date(),
        lastModifiedDate: new Date(),
        totalCost: 1,
        totalQuantity: 1,
        status: { value: OrderStatusEnum.Draft }
      } as OrderSummaryResponse;

      mockOrderSummary2 = {
        id: 'id-2',
        number: 'number-2',
        supplier: 'supplier-2',
        projectId: 'projectId-2',
        projectName: 'projectName-2',
        bomId: 'bomId-2',
        bomName: 'bomName-2',
        requiredByDate: new Date(),
        lastModifiedDate: new Date(),
        totalCost: 2,
        totalQuantity: 2,
        status: { value: OrderStatusEnum.Draft }
      } as OrderSummaryResponse;

      mockOrderSummaries = {
        items: [mockOrderSummary1, mockOrderSummary2],
        itemCount: 2,
        totalPages: 1,
        totalItems: 2,
        pageNumber: 1,
        pageSize: 2
      } as ProcurementPage<OrderSummaryResponse>;

      const projectsFacadeStub = MockService(SxuiProjectsFacade, {
        get selectedProject$() {
          return <any>of();
        },
        boms$: EMPTY,
        selectProject() {},
      });

      const translocoServiceStub: TranslocoService = <any>{
        translate() {},
        config: {
          availableLangs: ['en-GB', 'en-US'],
          defaultLang: 'en-US',
          reRenderOnLangChange: false,
        },
        langChanges$: of(),
      };

      const stateServiceStub = MockService(StateService, {
        orderSummaries$: EMPTY,
        address$: EMPTY,
        loadOrderSummaries() {},
        loadAddress() {},
      });

      const ordersFacadeStub = MockService(OrdersFacade, {
        ordersBreadcrumbs$: EMPTY,
      });

      TestBed.configureTestingModule({
        imports: [
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
               defaultLang: 'en',
            }
          }),
          TranslocoLocaleModule
        ],
        declarations: [
          LandingPageComponent,
          MockComponent(ProjectDetailsComponent),
          MockComponent(ManageProcurementProjectComponent),
        ],
        providers: [
          {
            BomsService,
            provide: SxuiProjectsFacade,
            useFactory: () => projectsFacadeStub,
          },
          { provide: TranslocoService, useFactory: () => translocoServiceStub },
          { provide: StateService, useFactory: () => stateServiceStub },
          { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        ],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      }).compileComponents();
    })
  );

  const mockTranslateObject = (translationKey, translationValue) => {
    const transloco = TestBed.inject(TranslocoService);

    transloco.translateObject = jasmine
      .createSpy('translateObject')
      .withArgs(jasmine.any(String))
      .and.returnValue(undefined)
      .withArgs(translationKey)
      .and.returnValue(translationValue);
  };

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
      const projectsFacadeSub = TestBed.inject(SxuiProjectsFacade);

      spyOn(projectsFacadeSub, 'selectProject');
      spyOnProperty(projectsFacadeSub, 'selectedProject$').and.returnValue(of(currentProject as any));

      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;

      const functionSpy = spyOn(component, 'mapToProjectDetails');

      fixture.detectChanges();

      expect(component.projectDetails).not.toBeNull();
      expect(functionSpy).toHaveBeenCalledWith(currentProject as any);
    });

    it('should populate the addressResponse with the infromation from state', () => {
      const addressMock = {
        address: 'address',
        city: 'city',
        country: 'country',
        state: 'state',
        postalCode: 'postalCode',
        stateProvince: 'stateProvince'
      } as AddressResponse;

      const fixture = TestBed.createComponent(LandingPageComponent);
      const component = fixture.componentInstance;

      const stateService = TestBed.inject(StateService);
      stateService.address$ = of(addressMock);

      fixture.detectChanges();

      expect(component.addressResponse).toEqual(addressMock);
    });

    it('should populate the orderSummaries with the infromation from state', () => {
      const fixture = TestBed.createComponent(LandingPageComponent);
      const component = fixture.componentInstance;

      const stateService = TestBed.inject(StateService);
      stateService.orderSummaries$ = of(mockOrderSummaries);
      spyOn(stateService, 'loadOrderSummaries');
      spyOn(stateService, 'loadAddress');

      const bomsService = TestBed.inject(BomsService);
      spyOn(bomsService, 'loadAllBoms');

      const projectsFacadeSub = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectsFacadeSub, 'selectProject');
      spyOnProperty(projectsFacadeSub, 'selectedProject$').and.returnValue(of(currentProject));

      fixture.detectChanges();

      component.orderSummaries$.subscribe((orderSummaries) => {
        expect(orderSummaries).toEqual(mockOrderSummaries.items);
      });

      expect(stateService.loadOrderSummaries).toHaveBeenCalledWith(currentProject.id, 1, 25);
      expect(bomsService.loadAllBoms).toHaveBeenCalledWith(currentProject.id, 1, 25);
      expect(stateService.loadAddress).toHaveBeenCalledWith(currentProject.address.text);
    });

    using
      .cases([null], [undefined])
      .it('should not call mapToProjectDetails when selected project is null', (value) => {
        const projectsFacadeSub = TestBed.inject(SxuiProjectsFacade);

        spyOn(projectsFacadeSub, 'selectProject');
        spyOnProperty(projectsFacadeSub, 'selectedProject$').and.returnValue(of(value));

        fixture = TestBed.createComponent(LandingPageComponent);
        component = fixture.componentInstance;

        const functionSpy = spyOn(component, 'mapToProjectDetails');

        fixture.detectChanges();

        expect(component.projectDetails).not.toBeNull();
        expect(functionSpy).not.toHaveBeenCalled();
      });
  });

  describe('afterViewInit', () => {
    it('should set breadcrumbs', () => {
      const projectsFacadeSub = TestBed.inject(SxuiProjectsFacade);
      spyOnProperty(projectsFacadeSub, 'selectedProject$').and.returnValue(of(currentProject as any));

      const ordersFacade = TestBed.inject(OrdersFacade);
      spyOn(ordersFacade, 'setOrdersBreadcrumbs');
      mockTranslateObject('procurementProjects.projects', 'Projects');

      component.ngAfterViewInit();

      expect(ordersFacade.setOrdersBreadcrumbs).toHaveBeenCalled();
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
        updatedOn: currentProject.updatedOn,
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
        updatedOn: currentProject.updatedOn,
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
        updatedOn: currentProject.updatedOn,
        createdBy: 'undefined undefined',
        address: undefined,
        licenseId: currentProject.license.id,
        procurement: {
          estimator: '',
          projectManager: '',
          internalProjectId: '',
          accountProjectId: '',
          suppliers: [],
          erpJobCode: ''
        },
      };

      component.mapToProjectDetails(<any>currentProjectUndefinedValues);

      expect(component.projectDetails).toEqual(procurementProject);
    });
  });

  describe('onCloseManageProjectPopup', () => {
    it('should set the hide the edit dialog and clear the project users', () => {
      const projectsFacadeSub = TestBed.inject(SxuiProjectsFacade);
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
