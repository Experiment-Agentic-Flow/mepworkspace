import { ComponentFixture, fakeAsync, TestBed, waitForAsync } from '@angular/core/testing';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ManageContractorsTranslocoLoadService } from '../../manage-contractors-transloco-load.service';
import { ContractorsListGridComponent } from './contractors-list-grid.component';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import {
  DxButtonModule,
  DxDrawerModule,
  DxDropDownBoxModule,
  DxPopupModule,
  DxTemplateModule,
} from 'devextreme-angular';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { BrowserTestingModule } from '@angular/platform-browser/testing';
import { ContractorCustomCellTemplateComponent } from './templates/contractor-custom-cell-template.component';
import { ContractorGroupHeaderCustomCellTemplateComponent } from './templates/contractor-group-header-cell-template.component';
import { ContractorActionsCellTemplateComponent } from './templates/contractor-actions-cell-template.component';
import { ContractorStatusDateCellTemplateComponent } from './templates/contractor-status-date-cell-template.component';
import { ContractorStatusCellTemplateComponent } from './templates/contractor-status-cell-template.component';
import { ContractorHeaderCustomCellTemplateComponent } from './templates/contractor-header-custom-cell-template';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';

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
      imports: [
        BrowserTestingModule,
        TranslocoModule,
        TranslocoTestingModule,
        DxTemplateModule,
        DxDrawerModule,
        DxPopupModule,
        DxDropDownBoxModule,
        DxButtonModule,
        DxDataGridModule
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
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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

  describe('getDisabledStatus', () => {
    it('should get disabled status', () => {
      const fixture = TestBed.createComponent(ContractorsListGridComponent);
      const component = fixture.componentInstance;
      const value1 = new Date('2018-04-30T02:15:12.356Z');
      const value2 = new Date('2018-04-30T02:15:12.356Z');
      spyOn(component, 'onSortingMethod').and.callThrough();
      const result = component.onSortingMethod(value1, value2);
      console.log(result);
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
      const fixture = TestBed.createComponent(ContractorsListGridComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'onSortingMethod').and.callThrough();
      const result = component.onSortingMethod(testData.value1, testData.value2);
      expect(result).toEqual(testData.expected);
    });
  })
  });
});
