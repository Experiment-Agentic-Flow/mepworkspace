import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { ProcurementProject, CardModel, BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { TranslocoService } from '@ngneat/transloco';
import { MockService, MockComponent } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { using } from 'jasmine-test-cases';

import { CardComponent } from '../../../components/card/card.component';
import { ManageProcurementProjectComponent } from '../../../components/manage-procurement-project/manage-procurement-project.component';
import { ProjectDetailsComponent } from '../../../components/project-details/project-details.component';
import { LandingPageComponent } from './landing-page.component';
import { StateService } from '../../../application-services/state.service';
import { OrderStatusEnum, OrderSummaryResponse, Paginated } from '@hcworkspace/sxui/orders/model';
import { AddressResponse } from '@hcworkspace/shared/platform/projects/model';

describe('LandingPageComponent', () => {
  let component: LandingPageComponent;
  let fixture: ComponentFixture<LandingPageComponent>;
  let currentProject: any;
  let mockOrderSummary1, mockOrderSummary2: OrderSummaryResponse;
  let mockOrderSummaries: Paginated<OrderSummaryResponse>;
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
        status: OrderStatusEnum.Draft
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
        status: OrderStatusEnum.Draft
      } as OrderSummaryResponse;

      mockOrderSummaries = {
        items: [mockOrderSummary1, mockOrderSummary2],
        itemCount: 2,
        totalPages: 1,
        totalItems: 2,
        pageNumber: 1,
        pageSize: 2
      } as Paginated<OrderSummaryResponse>;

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
        address$: EMPTY
      });

      TestBed.configureTestingModule({
        declarations: [
          LandingPageComponent,
          MockComponent(ProjectDetailsComponent),
          MockComponent(CardComponent),
          MockComponent(ManageProcurementProjectComponent),
        ],
        providers: [
          {
            provide: SxuiProjectsFacade,
            useFactory: () => projectsFacadeStub,
          },
          { provide: TranslocoService, useFactory: () => translocoServiceStub },
          { provide: StateService, useFactory: () => stateServiceStub }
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
        postalCode: 'postalCode'
      } as AddressResponse;

      const fixture = TestBed.createComponent(LandingPageComponent);
      const component = fixture.componentInstance;

      const stateService = TestBed.inject(StateService);
      stateService.address$ = of(addressMock);

      fixture.detectChanges();

      expect(component.addressResponse).toEqual(addressMock);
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

    it('should set totalsText in BOM card for 0 or more then 1 BOMS', () => {
      const translocoServiceStub = TestBed.inject(TranslocoService);
      const testCases = [{ count: 0 }, { count: 6 }];
      const projectsFacadeSub = TestBed.inject(SxuiProjectsFacade);

      spyOn(projectsFacadeSub, 'selectProject');
      spyOnProperty(projectsFacadeSub, 'selectedProject$').and.returnValue(of(currentProject as any));
      spyOn(translocoServiceStub, 'translate').and.returnValue('BOMS');
      testCases.forEach((test) => {
        mockBoms.totalItems = test.count;
        projectsFacadeSub.boms$ = of(mockBoms);

        fixture = TestBed.createComponent(LandingPageComponent);
        component = fixture.componentInstance;

        fixture.detectChanges();

        expect(component.bomsCardModel).not.toBeNull();
        expect(component.bomsCardModel.totalsText).toEqual(`${test.count} BOMS`);
      });
    });

    it('should set totalsText in BOM card for 1 BOM', () => {
      const projectsFacadeSub = TestBed.inject(SxuiProjectsFacade);
      const translocoServiceStub = TestBed.inject(TranslocoService);
      spyOn(projectsFacadeSub, 'selectProject');
      spyOnProperty(projectsFacadeSub, 'selectedProject$').and.returnValue(of(currentProject as any));
      spyOn(translocoServiceStub, 'translate').and.returnValue('BOM');

      projectsFacadeSub.boms$ = of(mockBoms);

      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.bomsCardModel).not.toBeNull();
      expect(component.bomsCardModel.totalsText).toEqual('1 BOM');
    });

    it('should set totalsText in QuotesAndOrders card for more then 1 Quote/Order', () => {
      const totalItems = 6;
      const translocoServiceStub = TestBed.inject(TranslocoService);
      const service = TestBed.inject(StateService);
      const projectsFacadeSub = TestBed.inject(SxuiProjectsFacade);

      spyOn(translocoServiceStub, 'translate').and.returnValue('Quotes & Orders');
      spyOnProperty(projectsFacadeSub, 'selectedProject$').and.returnValue(of(currentProject as any));

      mockOrderSummaries.totalItems = totalItems;
      service.orderSummaries$ = of(mockOrderSummaries);

      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.quotesAndOrdersCardModel).not.toBeNull();
      expect(component.quotesAndOrdersCardModel.totalsText).toEqual(`${totalItems} Quotes & Orders`);
    });

    it('should set totalsText in QuotesAndOrders card for 0 when no one order was found', () => {
      const translocoServiceStub = TestBed.inject(TranslocoService);
      const service = TestBed.inject(StateService);
      const projectsFacadeSub = TestBed.inject(SxuiProjectsFacade);

      spyOn(translocoServiceStub, 'translate').and.returnValue('Quotes & Orders');
      spyOnProperty(projectsFacadeSub, 'selectedProject$').and.returnValue(of(currentProject as any));

      mockOrderSummaries.totalItems = undefined;
      service.orderSummaries$ = of(mockOrderSummaries);

      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.quotesAndOrdersCardModel).not.toBeNull();
      expect(component.quotesAndOrdersCardModel.totalsText).toEqual('0 Quotes & Orders');
    });

    it('should set totalsText in QuotesAndOrders card for 1 Quote/Order', () => {
      const translocoServiceStub = TestBed.inject(TranslocoService);
      const service = TestBed.inject(StateService);
      const projectsFacadeSub = TestBed.inject(SxuiProjectsFacade);

      spyOn(translocoServiceStub, 'translate').and.returnValue('Quote / Order');
      spyOnProperty(projectsFacadeSub, 'selectedProject$').and.returnValue(of(currentProject as any));

      mockOrderSummaries.totalItems = 1;
      service.orderSummaries$ = of(mockOrderSummaries);

      fixture = TestBed.createComponent(LandingPageComponent);
      component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.quotesAndOrdersCardModel).not.toBeNull();
      expect(component.quotesAndOrdersCardModel.totalsText).toEqual('1 Quote / Order');
    });

    it('should create bomsCard component', () => {
      expect(component.bomsCardModel).toBeTruthy();
      expect(component.bomsCardModel).toEqual(
        {
          id: "bomCard",
          titleId: "bomCardTitle",
          title: "procurementProjects.boms",
          imageId: 'bomCardImage',
          image: "bom",
          totalId: "bomTotal",
          totalsText: ""
        } as CardModel);
    });

    it('should create QuotesAndOrdersCard component', () => {
      expect(component.quotesAndOrdersCardModel).toBeTruthy();
      expect(component.quotesAndOrdersCardModel).toEqual(
        {
          id: "quotesAndOrdersCard",
          titleId: "orderCardTitle",
          title: "procurementProjects.quotesAndOrders",
          imageId: "orderCardImage",
          image: "orders",
          totalId: "orderTotal",
          totalsText: ""
        } as CardModel);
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
