import { ComponentFixture, fakeAsync, TestBed, waitForAsync } from '@angular/core/testing';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ManageContractorsTranslocoLoadService } from '../../manage-contractors-transloco-load.service';
import { ContractorsListGridColumnDefinition } from './configuration/contractors-list-grid-column-definition';
import { ContractorsListGridConfig } from './configuration/contractors-list-grid-config';

import { ContractorsListGridComponent } from './contractors-list-grid.component';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { By } from '@angular/platform-browser';
import { DxDrawerModule, DxDropDownBoxModule, DxListComponent, DxPopupModule, DxTemplateModule } from 'devextreme-angular';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';


describe('ContractorsListGridComponent', () => {
  let component: ContractorsListGridComponent;
  let fixture: ComponentFixture<ContractorsListGridComponent>;

  beforeEach(waitForAsync(() => {
    const mockGridOptions = () => ({
      height: '500px',
      editing: {},
      columns: [{}] as any,
      dataSource: [],
    });

    const gridConfigFactoryStub = MockService(ContractorsListGridConfig, {
      getGridOptions: () => mockGridOptions(),
    });

    const gridColumnDefinitionStub = MockService(ContractorsListGridColumnDefinition, {
      supplier: {
        columns: [{ dataField: 'branch' }, { dataField: 'address' }],
      },
      contractor: {
        columns: [{ dataField: 'contractorName' }, { dataField: 'user' }, { dataField: 'companyAddress' }],
      },
      relationship: {
        columns: [{ dataField: 'status' }, { dataField: 'statusDate' }, { dataField: 'priceColumn' }, { dataField: 'actions' }],
      }
    });

    const manageContractorsTranslocoLoadServiceStub = MockService(ManageContractorsTranslocoLoadService, {
      isTranslationLoaded$: of(true),
    });

    const manageContractorsFacadeStub = MockService(ManageContractorsFacade, {
      openAssignPopUp: () => {},
      closeAssignPopUp: () => {},
      openUploadPopUp: () => {},
      closeUploadPopUp: () => {},
      openEditPopUp: () => {},
      closeEditPopUp: () => {},
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DxTemplateModule, DxDrawerModule, DxPopupModule, DxDropDownBoxModule],
      declarations: [ContractorsListGridComponent, MockComponent(MEPGridComponent), MockDirective(SpinnerDirective)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ContractorsListGridColumnDefinition, useFactory: () => gridColumnDefinitionStub },
        { provide: ContractorsListGridConfig, useFactory: () => gridConfigFactoryStub },
        { provide: ManageContractorsTranslocoLoadService, useFactory: () => manageContractorsTranslocoLoadServiceStub },
        { provide: ManageContractorsFacade, useFactory: () => manageContractorsFacadeStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ContractorsListGridComponent);
    component = fixture.componentInstance;
    component.branchesDropdown = {} as DxListComponent;
    component.companiesDropdown = {} as DxListComponent;
    component.statusDropdown = {} as DxListComponent;
    component.priceColumnsDropdown = {} as DxListComponent;
    component.branchesDropdown.selectedItemKeys = ['TSC'];
    component.companiesDropdown.selectedItemKeys = ['Trade Service Contract'];
    component.statusDropdown.selectedItemKeys = ['Rejected'];
    component.priceColumnsDropdown.selectedItemKeys = ['Test YE'];
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Grid Configuration', () => {
    it('should set the height to 100%', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.height).toEqual('100%');
    });

    it('should set the width t0 100%', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.width).toEqual('100%');
    });

    it('should set the editing mode to cell', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.editing!.mode).toEqual('cell');
    });

    it('should set the scrolling accordingly', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.scrolling!.showScrollbar).toEqual('onHover');
    });

    it('should set the "No Data" message when there is no data available', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.noDataText).toEqual('en.manageContractors.contractorsListGrid.noData');
    });

    it('should set the sorting mode to multiple', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
      expect(mepGrid.gridOptions.sorting.mode).toEqual('multiple');
    });
  });

  describe('Cell click', () => {
    const cases: any = [
      {
        columnIndex: 1,
        expected: true,
      },
      {
        columnIndex: 5,
        expected: false,
      },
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
        expected: 'contractorRelationship',
      },
      {
        count: 4,
        expected: 'contractorRelationships',
      },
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

  describe('onAssignPopUpClose', () => {
    it(`should close assign popup`, () => {
      const fixture = TestBed.createComponent(ContractorsListGridComponent);
      const component = fixture.componentInstance;

      component.onAssignPopUpClose();
    });
  });

  describe('onUploadPopUpClose', () => {
    it(`should close upload popup`, () => {
      const fixture = TestBed.createComponent(ContractorsListGridComponent);
      const component = fixture.componentInstance;

      component.onUploadPopUpClose();
    });
  });

  describe('getDataSource', () => {
    const mockData = [
      {
        id: 1,
        name: 'Branch Name',
      },
      {
        id: 2,
        name: 'Branch Name 2',
      },
    ];
    it(`should get the datasource`, () => {
      const fixture = TestBed.createComponent(ContractorsListGridComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'getDataSource').and.callThrough();
      const result = component.getDataSource(mockData);
      expect(result).toBeDefined();
    });
  });

  describe('getStatusArray', () => {
    it('should get the status array', () => {
      const fixture = TestBed.createComponent(ContractorsListGridComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'getStatusArray').and.callThrough();
      const result = component.getStatusArray();
      expect(result.length).toEqual(4);
    });
  });

  describe('onApplyFilter', () => {
    it('should apply filter on contractor list grid', () => {
      const fixture = TestBed.createComponent(ContractorsListGridComponent);
      const component = fixture.componentInstance;
      component.contractors = [
        {
          branch: 'TSC',
          address: 'San Diego CA9',
          contractorName: 'TSC IAN JOSLIN',
          user: 'Kelly Test',
          companyAddress: 'San Diego CA',
          status: 'Approved',
          statusDate: '2012-04-30T02:15:12.356Z',
          priceColumn: 'Price',
          requestedDate: '2012-04-30T02:15:12.356Z',
          companyCode: 5535,
          accountNumber: 83473873334,
          contractorEmail: 'hwagnertsc@mail.com',
          contractorPhone: '9843843344',
          phone: '(608) 698-9077',
          companyName: 'Trade Service',
          contactPerson: 'Hunter Wagner',
          supplierCompanyName: 'Innominds Distributor 1',
          users: [
            {
              userName: 'User Name',
              notificationFlag: true,
              attachmentFlag: true,
              "id": 1,
              "imageSrc": "/assets/images/profile.svg"

            },
          ],
        },
        {
          branch: 'Branch Name',
          address: 'Address 1',
          contractorName: 'Trade Service Contract',
          user: 'Peter Smith',
          companyAddress: 'Rancho Bernard',
          status: 'Rejected',
          statusDate: '2012-04-30T02:15:12.356Z',
          priceColumn: 'Test YE',
          requestedDate: '2012-04-30T02:15:12.356Z',
          companyCode: 5535,
          accountNumber: 83473873334,
          contractorEmail: 'hwagnertsc@mail.com',
          contractorPhone: '9843843344',
          phone: '(608) 698-9077',
          companyName: 'Trade Service',
          contactPerson: 'Hunter Wagner',
          supplierCompanyName: 'Innominds Distributor 1',
          users: [
            {
              userName: 'User Name',
              notificationFlag: true,
              attachmentFlag: true,
              "id": 1,
              "imageSrc": "/assets/images/profile.svg"
            },
          ],
        },
      ];
      component.filteredContractors = component.contractors;
      component.branchesDropdown = {} as DxListComponent;
      component.companiesDropdown = {} as DxListComponent;
      component.statusDropdown = {} as DxListComponent;
      component.priceColumnsDropdown = {} as DxListComponent;
      component.branchesDropdown.selectedItemKeys = ['TSC'];
      component.companiesDropdown.selectedItemKeys = [];
      component.statusDropdown.selectedItemKeys = ['Approved'];
      component.priceColumnsDropdown.selectedItemKeys = [];
      spyOn(component, 'onApplyFilter').and.callThrough();
      component.onApplyFilter();
      expect(component.filteredContractors.length).toEqual(1);
    });
  });

  describe('getDisabledStatus', () => {
    it('should get disabled status', () => {
      const fixture = TestBed.createComponent(ContractorsListGridComponent);
      const component = fixture.componentInstance;
      component.branchesDropdown = {} as DxListComponent;
      component.branchesDropdown.selectedItemKeys = ['TSC', 'Branch Name'];
      spyOn(component, 'getDisabledStatus').and.callThrough();
      const result = component.getDisabledStatus(component.branchesDropdown.selectedItemKeys);
      expect(result).toEqual(false);
    });
  });

  describe('onEditPopUpClose', () => {
    it(`should close edit popup`, () => {
      const fixture = TestBed.createComponent(ContractorsListGridComponent);
      const component = fixture.componentInstance;

      component.onEditPopUpClose();
    });
  });
});
