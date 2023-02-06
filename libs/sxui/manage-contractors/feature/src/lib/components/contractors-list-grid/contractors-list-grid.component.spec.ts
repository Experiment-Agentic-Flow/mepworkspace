import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ManageContractorsTranslocoLoadService } from '../../manage-contractors-transloco-load.service';
import { ContractorsListGridColumnDefinition } from './configuration/contractors-list-grid-column-definition';
import { ContractorsListGridConfig } from './configuration/contractors-list-grid-config';

import { ContractorsListGridComponent } from './contractors-list-grid.component';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { By } from '@angular/platform-browser';
import { DxDrawerModule, DxPopupModule, DxTemplateModule } from 'devextreme-angular';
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
        columns: [{ dataField: 'status' }, { dataField: 'statusDate' }, { dataField: 'priceColumn' }],
      },
      actionHeader: {
        columns: [{ dataField: 'actions' }],
      },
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
      imports: [TranslocoTestingModule, DxTemplateModule, DxDrawerModule, DxPopupModule],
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

  describe('onEditPopUpClose', () => {
    it(`should close edit popup`, () => {
      const fixture = TestBed.createComponent(ContractorsListGridComponent);
      const component = fixture.componentInstance;

      component.onEditPopUpClose();
    });
  });
});
