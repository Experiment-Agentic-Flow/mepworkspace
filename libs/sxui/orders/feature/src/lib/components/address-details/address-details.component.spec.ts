import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AddressDetailsComponent } from "./address-details.component";
import { MockService } from "ng-mocks";
import { OrdersFacade } from "@hcworkspace/sxui/orders/data-access";
import { EMPTY } from "rxjs";
import { StateService } from "@hcworkspace/sxui/orders/feature";
import { ErpSync, OrderResponse, OrderStatusEnum, ProgressStatusEnum } from "@hcworkspace/sxui/orders/model";
import { CivicAddress } from "@hcworkspace/shared/user-interface/mep-civic-address";
import { ProcurementProjectResponse } from "@hcworkspace/sxui/procurement-projects/model";

describe('AddressDetailsComponent', () => {
  let component: AddressDetailsComponent;
  let fixture: ComponentFixture<AddressDetailsComponent>;
  let mockOrder: OrderResponse;
  let mockAddress: CivicAddress;
  let mockErp: ErpSync;
  let mockSelectedProject: ProcurementProjectResponse;

  beforeEach(async () => {

    mockAddress = {
      address1: 'address-1',
      address2: 'address-2',
      stateProvince: 'state',
      city: 'city',
      postalCode: 'postalCode',
      country: 'country',
    } as CivicAddress;

    mockErp = {
      status: {value: ProgressStatusEnum.Completed},
      vendorCode: 'vendorCode',
      glCode: 'glCode',
      erpJobCode: 'erpJobCode',
      syncDateTime: new Date('2023-03-20T06:29:18.247Z'),
    } as ErpSync;

    mockOrder = {
      accountNumber: 'account-no-1',
      billing: mockAddress,
      bomName: 'bom-name-1',
      contactEmails: ['contact-email-1'],
      erpSync: mockErp,
      id: 'id-1',
      internalNotes: 'internal-notes-1',
      isDigital: false,
      isEmailToSupplier: false,
      projectName: 'project-name-1',
      projectId: 'project-id-1',
      number: 'purchase-order-no-1',
      requiredByDate: new Date(),
      delivery: mockAddress,
      status: {value: OrderStatusEnum.Submitted},
      supplierId: 'supplier-id',
      supplierName: 'supplier-name-1',
      totalCost: 1000,
      totalQuantity: 10,
      lastModified: new Date(),
    } as OrderResponse;

    mockSelectedProject = {
      id: "id",
      name: "name",
      rootId: "rootId",
      procurement: {
        erpJobCode: "erpJobCode",
        estimator: "estimator",
        projectManager: "projectManager",
        accountProjectId: "accountProjectId",
        internalProjectId: "internalProjectId",
        suppliers: []
      }
    } as ProcurementProjectResponse;

    const ordersFacadeStub = MockService(OrdersFacade, {
      order$: EMPTY,
    });

    const stateServiceStub = MockService(StateService, {
      isSendToERPEnabled$: EMPTY,
      selectedProject$: EMPTY,
      relationships$: EMPTY,
      contacts$: EMPTY,
      getProject: () => mockSelectedProject,
      selectProject: () => {},
      loadRelationships:() => {},
      loadContacts: () => {}
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      declarations: [AddressDetailsComponent],
      providers: [
        {provide: OrdersFacade, useFactory: () => ordersFacadeStub},
        {provide: StateService, useFactory: () => stateServiceStub},
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddressDetailsComponent);
    component = fixture.componentInstance;

    component.order = mockOrder;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
