import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockModule, MockService } from 'ng-mocks';
import { of, Subject } from 'rxjs';
import { ManageContractorsTranslocoLoadService } from '../../manage-contractors-transloco-load.service';
import { ContractorsListGridComponent } from './contractors-list-grid.component';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import {
  DxButtonModule,
  DxDrawerModule,
  DxDropDownBoxModule,
  DxPopupModule,
  DxTemplateModule
} from 'devextreme-angular';
import {
  ContractorService,
  ManageContractorsFacade
} from '@hcworkspace/sxui/manage-contractors/data-access';
import { DistributorSummary } from 'libs/sxui/manage-contractors/model/src/lib/models/distributor.-summary.model';
import {
  BatchResponse,
  ContactResponse,
  ContactResponseItem,
  ContractorResponse,
  DistributorResponse,
  Relationship,
  RelationshipResponse,
  RelationshipStatusEnum
} from '@hcworkspace/sxui/manage-contractors/model';
import { Paginated } from '@hcworkspace/sxui/orders/model';
import { ContractorSummary } from 'libs/sxui/manage-contractors/model/src/lib/models/contractor-summary.model';
import { AddressResponse } from 'libs/sxui/manage-contractors/model/src/lib/models/address-response.model';
import { BrowserTestingModule } from '@angular/platform-browser/testing';
import { ContractorCustomCellTemplateComponent } from './templates/contractor-custom-cell-template.component';
import {
  ContractorGroupHeaderCustomCellTemplateComponent
} from './templates/contractor-group-header-cell-template.component';
import { ContractorActionsCellTemplateComponent } from './templates/contractor-actions-cell-template.component';
import { ContractorStatusDateCellTemplateComponent } from './templates/contractor-status-date-cell-template.component';
import { ContractorStatusCellTemplateComponent } from './templates/contractor-status-cell-template.component';
import { ContractorHeaderCustomCellTemplateComponent } from './templates/contractor-header-custom-cell-template';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { DxPromise } from 'devextreme/core/utils/deferred';
import { By } from '@angular/platform-browser';
import { CONTRACTOR_BASE_URI } from '@hcworkspace/sxui/manage-contractors/tokens';

describe('ContractorsListGridComponent', () => {
  let component: ContractorsListGridComponent;
  let fixture: ComponentFixture<ContractorsListGridComponent>;
  let mockDistributorSummary: DistributorSummary;
  let mockContractorSummary: ContractorSummary;
  let mockRelationshipResponse: RelationshipResponse;
  let mockRelationship: Relationship;
  let mockRelationships: Paginated<Relationship>;
  let mockDistributors: Paginated<DistributorResponse>;
  let mockDistributorResponse: DistributorResponse;
  let mockAddressResponse: AddressResponse;
  let mockContactResponse: ContactResponse;
  let mockContractorResponse: ContractorResponse;
  let mockContactResponseItem: ContactResponseItem;
  let mockContractorDetails: BatchResponse<ContactResponseItem>;
  let manageContractorsFacade: ManageContractorsFacade;

  beforeEach(waitForAsync(() => {
    const mockGridOptions = () => ({
      height: '500px',
      editing: {},
      columns: [{}] as any,
      dataSource: []
    });

    const manageContractorsTranslocoLoadServiceStub = MockService(ManageContractorsTranslocoLoadService, {
      isTranslationLoaded$: of(true)
    });

    const contractorServiceStub = MockService(ContractorService, {});

    const manageContractorsFacadeStub = MockService(ManageContractorsFacade, {
      openAssignPopUp: () => {
      },
      closeAssignPopUp: () => {
      },
      openUploadPopUp: () => {
      },
      closeUploadPopUp: () => {
      },
      openEditPopUp: () => {
      },
      closeEditPopUp: () => {
      },
      loadAllRelationships: () => {
      }
    });

    mockDistributorSummary = {
      id: '1',
      name: 'distributorTestName',
      url: 'distributorTestUrl'
    } as DistributorSummary;
    mockContractorSummary = {
      id: '2',
      name: 'contractorTestName',
      url: 'contractorTestUrl'
    } as ContractorSummary;

    mockRelationshipResponse = {
      id: '3',
      distributor: mockDistributorSummary,
      contractor: mockContractorSummary,
      status: 'pending',
      statusUtc: '2020-10-10',
      details: []
    } as RelationshipResponse;

    mockRelationship = {
      relationship: mockRelationshipResponse,
      pricingEnabled: true,
      orderingEnabled: false,
      accountNumber: 12314,
      priceColumn: '100',
      contractorPointOfContact: '12'
    } as Relationship;

    mockRelationships = {
      items: [mockRelationship],
      itemCount: 1,
      totalPages: 1,
      totalItems: 1,
      pageNumber: 1,
      pageSize: 100
    } as Paginated<Relationship>;

    mockAddressResponse = {
      address1: 'address-1-test',
      address2: 'address-2-test',
      city: 'city-test',
      country: 'country-test',
      stateProvince: 'state-test',
      postalCode: 'postal-code-test'
    } as AddressResponse;

    mockDistributorResponse = {
      id: '1',
      name: 'distributorTestName',
      branchName: 'distributorBranchName',
      phone: '834848309',
      address: mockAddressResponse

    } as DistributorResponse;

    mockDistributors = {
      items: [mockDistributorResponse, mockDistributorResponse],
      itemCount: 1,
      totalPages: 2,
      totalItems: 2,
      pageNumber: 1,
      pageSize: 1
    } as Paginated<DistributorResponse>;

    mockContractorResponse = {
      id: '2',
      name: 'contractorTestName',
      phone: '2134232-322',
      address: mockAddressResponse
    } as ContractorResponse;

    mockContactResponse = {
      userId: '10',
      name: 'testUser',
      contractor: mockContractorResponse,
      email: 'something@gmail.com'
    } as ContactResponse;

    mockContactResponseItem = {
      identifier: '10',
      item: mockContactResponse
    } as ContactResponseItem;

    mockContractorDetails = {
      requestCount: 1,
      missingCount: 0,
      itemCount: 1,
      items: [mockContactResponseItem]
    } as BatchResponse<ContactResponseItem>;

    TestBed.configureTestingModule({
      imports: [
        BrowserTestingModule,
        TranslocoModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en'
          }
        }),
        HttpClientTestingModule,
        MockModule(DxTemplateModule),
        MockModule(DxDrawerModule),
        MockModule(DxPopupModule),
        MockModule(DxDropDownBoxModule),
        MockModule(DxButtonModule),
        MockModule(DxDataGridModule)
      ],
      declarations: [
        ContractorsListGridComponent,
        MockComponent(MEPGridComponent),
        MockComponent(ContractorCustomCellTemplateComponent),
        MockComponent(ContractorGroupHeaderCustomCellTemplateComponent),
        MockComponent(ContractorActionsCellTemplateComponent),
        MockComponent(ContractorStatusDateCellTemplateComponent),
        MockComponent(ContractorStatusCellTemplateComponent),
        MockComponent(ContractorHeaderCustomCellTemplateComponent),
        MockDirective(SpinnerDirective)
      ],
      providers: [
        { provide: ManageContractorsTranslocoLoadService, useFactory: () => manageContractorsTranslocoLoadServiceStub },
        { provide: ContractorService, useFactory: () => contractorServiceStub },
        [ContractorService, { provide: CONTRACTOR_BASE_URI, useFactory: () => 'http://contractorServiceUrl' }],
        { provide: ManageContractorsFacade, useFactory: () => manageContractorsFacadeStub },
        provideZoneChangeDetection()
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(ContractorsListGridComponent);
    component = fixture.componentInstance;
    component.contractors = [];
    component.distributorsBranches = [];
    component.relationships = [];
    manageContractorsFacade = TestBed.inject(ManageContractorsFacade);
    manageContractorsFacade.getContractorDetails$ = of(mockContractorDetails);
    manageContractorsFacade.getAllRelationships$ = of(mockRelationships);
    manageContractorsFacade.getDistributorBranches$ = of(mockDistributors);
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Cell click', () => {
    const cases: any = [
      {
        columnIndex: 1,
        key: 1,
        component: {
          selectRows(keys: Array<any>, preserve: boolean): DxPromise<Array<any>> {
            return undefined;
          }
        },
        expected: false
      },
      {
        columnIndex: 5,
        key: 2,
        component: {
          selectRows(keys: Array<any>, preserve: boolean): DxPromise<Array<any>> {
            return undefined;
          }
        },
        expected: false
      },
      {
        columnIndex: 6,
        key: 3,
        component: {
          selectRows(keys: Array<any>, preserve: boolean): DxPromise<Array<any>> {
            return undefined;
          }
        },
        rowType: ' data',
        expected: true
      }
    ];
    cases.forEach((testData) => {
      it(`should open and close drawer based on column index: ${testData.columnIndex}`, () => {
        const fixture = TestBed.createComponent(ContractorsListGridComponent);
        const component = fixture.componentInstance;
        component.onCellClick(testData);
        expect(component.isDrawerOpen).toEqual(testData.expected);
      });
    });
  });

  describe('getTranslation', () => {
    const cases: any = [
      {
        count: 1,
        expected: 'contractorRelationship'
      },
      {
        count: 4,
        expected: 'contractorRelationships'
      }
    ];

    cases.forEach((testData) => {
      it(`should return correct translation key for count: ${testData.count}`, () => {
        const fixture = TestBed.createComponent(ContractorsListGridComponent);
        const component = fixture.componentInstance;
        const result = component.getTranslation(testData.count);
        expect(result).toEqual(testData.expected);
      });
    });
  });

  describe('Grid Configuration', () => {
    it('should update the contractorsCount text with the number of items in the grid', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      const mockEvent = <any>{
        component: {
          getDataSource() {
            return {
              items() {
                return [
                  { id: 1, name: 'Contractor 1' },
                  { id: 2, name: 'Contractor 2' },
                  { id: 3, name: 'Contractor 3' }
                ];
              }
            };
          }
        }
      };

      mepGrid.gridOptions.onContentReady(mockEvent);
      fixture.detectChanges();
      const countOrdersElement = fixture.debugElement.query(By.css('.contractors-count')).nativeElement;
      expect(countOrdersElement.innerText).toEqual('3 Contractors');
    });
  });

  describe('getDisabledStatus', () => {
    it('should get disabled status', () => {
      const fixture = TestBed.createComponent(ContractorsListGridComponent);
      const component = fixture.componentInstance;
      const value1 = new Date('2018-04-30T02:15:12.356Z');
      const value2 = new Date('2018-04-30T02:15:12.356Z');
      spyOn(component, 'onSortingMethod').and.callThrough();
      const result = component.onSortingMethod(value1, value2);
    });
  });

  describe('onSortingMethod', () => {
    const cases = [
      {
        value1: new Date('2018-04-30T02:15:12.356Z'),
        value2: new Date('2018-04-30T02:15:12.356Z'),
        expected: 0
      },
      {
        value1: new Date('2018-04-30T02:15:12.356Z'),
        value2: new Date('2018-04-30T02:16:12.356Z'),
        expected: 1
      },
      {
        value1: new Date('2018-04-30T02:16:12.356Z'),
        value2: new Date('2018-04-30T02:15:12.356Z'),
        expected: -1
      }
    ];
    cases.forEach((testData) => {
      it(`should sort date`, () => {
        spyOn(component, 'onSortingMethod').and.callThrough();
        const result = component.onSortingMethod(testData.value1, testData.value2);
        expect(result).toEqual(testData.expected);
      });
    });
  });

  describe('onUpdate', () => {
    it('should update contractors array when called with an existing relationshipId', () => {
      const data = {
        updatedData: { status: RelationshipStatusEnum.Approved, branch: mockDistributorResponse.branchName },
        relationshipId: mockRelationshipResponse.id
      };

      component.relationships = mockRelationships.items;
      component.distributorsBranches = [mockDistributorResponse];

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            repaint: jasmine.createSpy('repaint')
          }
        }
      };

      component.onUpdate(data);

      const updatedContractors = component['contractors'];

      expect(updatedContractors.length).toBe(component.contractors.length);

      const updatedContractor = updatedContractors.find(c => c.relationshipId === data.relationshipId);
      expect(updatedContractor).toBeTruthy();

      expect(updatedContractor).toEqual(jasmine.objectContaining(data.updatedData));
    });
  });

  describe('getContractorDetails$', () => {
    it('should stop spinner and show no data', fakeAsync(() => {
      let getContractorDetails$: Subject<any> = new Subject<any>;

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.getContractorDetails$ = getContractorDetails$.asObservable();

      manageContractorsFacade.getContractorDetails$ = of(null);
      manageContractorsFacade.getAllRelationships$ = of(null);
      manageContractorsFacade.getDistributorBranches$ = of(mockDistributors);
      component.ngOnInit();
      getContractorDetails$.next(null);
      tick();
      expect(component.showLoader).toEqual(false);
      expect(component.gridOptions.noDataText).toEqual('manageContractors.contractorsListGrid.noData');
    }));

    it('should stop loader and set grid data', fakeAsync(() => {
      let getContractorDetails$: Subject<any> = new Subject<any>;

      const manageContractorsFacade = TestBed.inject(ManageContractorsFacade);

      manageContractorsFacade.getContractorDetails$ = getContractorDetails$.asObservable();

      manageContractorsFacade.getContractorDetails$ = of(mockContractorDetails);
      manageContractorsFacade.getAllRelationships$ = of(mockRelationships);
      manageContractorsFacade.getDistributorBranches$ = of(mockDistributors);
      component.ngOnInit();

      getContractorDetails$.next(mockContractorDetails);
      tick();

      expect(component.showLoader).toEqual(false);
      expect(component.relationships).toEqual(mockRelationships.items);
      expect(component.distributorsBranches).toEqual(mockDistributors.items);
    }));
  });
});

