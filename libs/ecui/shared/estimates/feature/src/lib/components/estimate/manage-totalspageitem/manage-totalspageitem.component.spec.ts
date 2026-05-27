import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ManageTotalsPageItemComponent, PopupActionTypes, BreadcrumbAction } from './manage-totalspageitem.component';
import { TotalsPageEditItem } from './totals-page-edit-item';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of } from 'rxjs';
import { HttpClientModule } from '@angular/common/http';
import { EstimatesConfig } from '@hcworkspace/ecui/shared/estimates/data-access';
import { ProjectConfig } from '@hcworkspace/ecui/shared/projects/data-access';
import { ProjectDetails, ProjectService } from '@hcworkspace/ecui/shared/projects/data-access';
import { UnitService } from '@hcworkspace/ecui/shared/units/data-access';
import { BsConfirmModalComponent, MoreKeys, SnackbarEntryMessageType, SnackbarEntryActionType, UiCommonModule, CommandRouter } from '@hcworkspace/ecui/ui-common';
import { TotalsPageItem, TotalsPageItemType, MarkupCalcType } from '../../../data/totalspageitem';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';

describe('ManageTotalsPageItemComponent', () => {
  let component: ManageTotalsPageItemComponent;
  let fixture: ComponentFixture<ManageTotalsPageItemComponent>;
  let netCost: TotalsPageEditItem;
  let grandTotal: TotalsPageEditItem;
  let item1: TotalsPageEditItem;
  let item2: TotalsPageEditItem;

  const projectServiceStub = <any>{
    getConfigAndProjects() {
      return of({ item1: { isDisabled: false }, item2: [] });
    },
    getById(id: string) {
      return of({ id: '1' });
    },
    delete(id: string) {
      return of(true);
    },
    getDetails(id: string) {
      return of(new ProjectDetails());
    }
  };

  const unitServiceStub = <any>{
    getUnitsMetaData() {
      return of({ items: undefined });
    }
  };

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        HttpClientModule, TranslocoLocaleModule, UiCommonModule
      ],
      declarations: [ManageTotalsPageItemComponent],
      providers: [
        { provide: UnitService, useFactory: () => unitServiceStub },
        {
          provide: EstimatesConfig,
          useValue: {
            estimateURI: 'https://dev-services.trimbleplatform.ninja/estimates/estimate'
          }
        },
        {
          provide: ProjectConfig,
          useValue: {
            projectURI: 'http://service/projects'
          }
        },
        {
          provide: ActivatedRoute,
          useValue: {
            params: of({
              estimateId: 2,
              projectId: 1
            })
          }
        },
        { provide: ProjectService, useFactory: () => projectServiceStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageTotalsPageItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    netCost = new TotalsPageEditItem(new TotalsPageItem("", "nc", "Net Costs", TotalsPageItemType.NetCosts));
    grandTotal = new TotalsPageEditItem(new TotalsPageItem("", "gt", "Grand Total", TotalsPageItemType.GrandTotal));
    item1 = new TotalsPageEditItem(new TotalsPageItem("", "1", "item1", TotalsPageItemType.Markup, MarkupCalcType.Percent));
    item2 = new TotalsPageEditItem(new TotalsPageItem("", "2", "item2", TotalsPageItemType.Spacer));

    netCost.totalsPageItem.order = 1;
    item1.totalsPageItem.order = 2;
    item2.totalsPageItem.order = 3;
    grandTotal.totalsPageItem.order = 5; // that is a 5
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
      // Coverage
      component.estimateName = 'Estimate';
      component.isVisible = false;
      component.isVisible = true;
      component.costTypes = undefined;
      component.costTypes = [];
      component.totalsPageItems = [];
      component.selectedId = '';

      component.undoRedoStack = new UndoRedoStack();
      component.commandRouter = new CommandRouter();

      expect(netCost.nameColumnDisplay).toBeDefined();
      expect(netCost.typeColumnDisplay).toBeDefined();
      expect(netCost.costTypeColumnDisplay).toBeDefined();
      expect(netCost.valueColumnDisplay).toBe(0);
    });
  });

  describe('onChangeTotalsPageItem', () => {
    it('on Subtotal Changing', () => {
      const subtotal = new TotalsPageEditItem();
      subtotal.totalsPageItem.id = 'Id1';
      subtotal.totalsPageItem.name = 'Old Name';
      subtotal.totalsPageItem.applyToMarkupsAndTotals = ['subtotal'];
      subtotal.totalsPageItem.compoundingSubtotal = true;
      component.totalsPageItemList = [subtotal];
      component.totalsPageItem = subtotal;
      const event = { id: 'Id1', fieldName: 'applyToMarkupsAndTotals', oldValue: ['subtotal'], newValue: ['subtotal1'] };
      component.onChangeTotalsPageItem(event);
      expect(component.totalsPageItem.totalsPageItem.applyToMarkupsAndTotals[0]).toEqual('subtotal1');

      const event1 = { id: 'Id1', fieldName: 'compoundingSubtotal', oldValue: 'true', newValue: 'false' };
      component.onChangeTotalsPageItem(event);
      expect(component.totalsPageItem.totalsPageItem.compoundingSubtotal).toEqual(true);
    });
  });

  describe('createTotalsPageItem', () => {
    it('create new one', ()=> {
      const length = component.totalsPageItemList.length;
      const subtotal = 'subtotal';
      component.createTotalsPageItem(subtotal);
      expect(component.totalsPageItemList.length).toBe(length + 1);
      const markup = 'markup';
      component.createTotalsPageItem(markup);
      expect(component.totalsPageItemList.length).toBe(length + 2);
      const spacer = 'spacer';
      component.createTotalsPageItem(spacer);
      expect(component.totalsPageItemList.length).toBe(length + 3);
    });
  });

  describe('totalsPageItemGetRowToggleInfo', () => {
    it('check totalsPageItemGetRowToggleInfo', ()=> {
      let item = new TotalsPageEditItem();

      item.totalsPageItem.active = false;

      let result = component.totalsPageItemGetRowToggleInfo(item);

      expect(result.toggleIsOn).toBeFalsy();

      item.totalsPageItem.active = true;
      result = component.totalsPageItemGetRowToggleInfo(item);

      expect(result.toggleIsOn).toBeTruthy();

      item.totalsPageItem.type = TotalsPageItemType.NetCosts;
      result = component.totalsPageItemGetRowToggleInfo(item);
      expect(result.hideToggle).toBeTruthy();

      item.totalsPageItem.type = TotalsPageItemType.GrandTotal;
      result = component.totalsPageItemGetRowToggleInfo(item);
      expect(result.hideToggle).toBeTruthy();
    });
  });

  describe('getRowDragDropInfo', () => {
    it('check getRowDragDropInfo', ()=> {
      let item = new TotalsPageEditItem();

      item.totalsPageItem.type = TotalsPageItemType.NetCosts;
      let result = component.getRowDragDropInfo(item);
      expect(result.isRowToDrag).toBeFalse();

      item.totalsPageItem.type = TotalsPageItemType.GrandTotal;
      result = component.getRowDragDropInfo(item);
      expect(result.isRowToDrag).toBeFalse();

      item.totalsPageItem.type = TotalsPageItemType.Markup;
      result = component.getRowDragDropInfo(item);
      expect(result.isRowToDrag).toBeTrue();
    });
  });

  describe('getRowDisplayInfo', () => {
    it('check getRowDisplayInfo', ()=> {
      let item = new TotalsPageEditItem();

      item.totalsPageItem.type = TotalsPageItemType.Markup;
      let result = component.getRowDisplayInfo(item);
      expect(result.bkgdColor).toBeFalsy();

      item.totalsPageItem.type = TotalsPageItemType.Subtotal;
      result = component.getRowDisplayInfo(item);
      expect(result.bkgdColor).toBeTruthy();
    });
  });

  describe('breadcrumbClicked', () => {
    it('check breadcrumbClicked and loadFromTotalsPageItems', ()=> {
      let item = new TotalsPageItem("", "");
      item.type = TotalsPageItemType.Subtotal;
      component.totalsPageItems = [item];
      component.breadcrumbClicked({ action: BreadcrumbAction.ToEstimate});
      expect(component.totalsPageItemList.length).toBeGreaterThan(0);
      component.breadcrumbClicked({ action: BreadcrumbAction.None});
      expect(component.totalsPageItemList.length).toBeGreaterThan(0);
      component.panelVisible = undefined;
      component.breadcrumbClicked({ action: BreadcrumbAction.ToEstimate});
      expect(component.totalsPageItemList.length).toBeGreaterThan(0);

    });

    it('check breadcrumbClicked and loadFromTotalsPageItems', ()=> {
      let item = new TotalsPageItem("", "");
      item.type = TotalsPageItemType.Subtotal;
      component.totalsPageItems = [item];
      component.breadcrumbClicked({ action: BreadcrumbAction.ToEstimate});
      expect(component.totalsPageItemList.length).toBeGreaterThan(0);
      component.breadcrumbClicked({ action: BreadcrumbAction.None});
      expect(component.totalsPageItemList.length).toBeGreaterThan(0);
      component.panelVisible = undefined;
      component.breadcrumbClicked({ action: BreadcrumbAction.ToEstimate});
      expect(component.totalsPageItemList.length).toBeGreaterThan(0);

    });
  });

  describe('invokeCommandOnRow', () => {
    it('create duplicate', ()=> {
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      const event: { row: TotalsPageEditItem, menuItem: string } = {row:item1,menuItem:MoreKeys.Duplicate};
      component.invokeCommandOnRow(event);
      expect(component.totalsPageItemList.length).toBe(5);
    });

    it('delete totalsPage Item ',()=> {
      component.totalsPageConfirmModal = new BsConfirmModalComponent();

      item2.totalsPageItem.applyToMarkupsAndTotals = ["1"];
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      const event: { row: TotalsPageEditItem, menuItem: string } = {row:item1,menuItem:MoreKeys.Delete};
      component.invokeCommandOnRow(event);
      expect(component.totalsPageItemList.length).toBe(3);

      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      const row: { row: TotalsPageEditItem, menuItem: string } = {row:item2,menuItem:MoreKeys.Delete};
      component.invokeCommandOnRow(row);
      expect(component.totalsPageItemList.length).toBe(3);
    });

    it('delete the totalpage item which is linked to other deactivated item',()=> {
      item2.totalsPageItem.applyToMarkupsAndTotals = ["1"];
      item2.totalsPageItem.active = false;
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      const event: { row: TotalsPageEditItem, menuItem: string } = {row:item1,menuItem:MoreKeys.Delete};
      component.invokeCommandOnRow(event);
      expect(component.totalsPageItemList.length).toBe(3);
    });

    it('deactivate totalsPage Item ',()=> {
      component.totalsPageConfirmModal = new BsConfirmModalComponent();
      item2 = new TotalsPageEditItem(new TotalsPageItem("", "1", "item1", TotalsPageItemType.Markup, MarkupCalcType.Percent));
      item2.totalsPageItem.active = true;
      item2.totalsPageItem.applyToMarkupsAndTotals = ["1"];
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      const event: { row: TotalsPageEditItem, menuItem: string } = {row:item1,menuItem:MoreKeys.TurnOff};
      component.invokeCommandOnRow(event);
      expect(component.deleteOrDeactivate).toBe(PopupActionTypes.Deactivate);
    });

    it('deactivated markup which is being referenced in one of the deactive markup',()=> {
      component.totalsPageConfirmModal = new BsConfirmModalComponent();

      item1.totalsPageItem.active = false;
      item2.totalsPageItem.active = false;
      item2.totalsPageItem.applyToMarkupsAndTotals = ["1"];
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      const event: { row: TotalsPageEditItem, menuItem: string } = {row:item2,menuItem:MoreKeys.TurnOn};
      component.invokeCommandOnRow(event);
      expect(component.deleteOrDeactivate).toBe(PopupActionTypes.Default);
      expect(component.totalsPageItemToActiveOrDeactive).toBe(item2);
    });
  });

  describe('onRowClick', () => {
    it('should select the row', () => {
      const item = new TotalsPageEditItem();
      item.totalsPageItem.type = TotalsPageItemType.Subtotal;
      component.onRowClick({row: item});
      expect(component.showEditSubtotalPanel).toBeTruthy();

      item.totalsPageItem.type = TotalsPageItemType.Markup;
      component.onRowClick({row: item});
      expect(component.showEditMarkupPanel).toBeTruthy();

      item.totalsPageItem.type = TotalsPageItemType.Spacer;
      component.onRowClick({row: item});
      expect(component.showEditSpacerPanel).toBeTruthy();

      item.totalsPageItem.type = TotalsPageItemType.NetCosts;
      component.onRowClick({row: item});
    });
  });

  describe('rowOrderChange', () => {
    it('should rowOrderChange', () => {
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];

      expect(component.rowOrderChange({previousIndex: 0, currentIndex: 1, updatedTableRows: component.totalsPageItemList})).toBe(false);
      expect(component.rowOrderChange({previousIndex: 3, currentIndex: 2, updatedTableRows: component.totalsPageItemList})).toBe(false);
      expect(component.rowOrderChange({previousIndex: 1, currentIndex: 0, updatedTableRows: component.totalsPageItemList})).toBe(false);
      expect(component.rowOrderChange({previousIndex: 1, currentIndex: 4, updatedTableRows: component.totalsPageItemList})).toBe(false);
      expect(component.rowOrderChange({previousIndex: 1, currentIndex: 2, updatedTableRows: component.totalsPageItemList})).toBe(true);
    });

    it('should rowOrderChange', () => {
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];

      expect(component.rowOrderChange({previousIndex: 0, currentIndex: 1, updatedTableRows: component.totalsPageItemList})).toBe(false);
      expect(component.rowOrderChange({previousIndex: 3, currentIndex: 2, updatedTableRows: component.totalsPageItemList})).toBe(false);
      expect(component.rowOrderChange({previousIndex: 1, currentIndex: 0, updatedTableRows: component.totalsPageItemList})).toBe(false);
      expect(component.rowOrderChange({previousIndex: 1, currentIndex: 4, updatedTableRows: component.totalsPageItemList})).toBe(false);
      expect(component.rowOrderChange({previousIndex: 1, currentIndex: 2, updatedTableRows: component.totalsPageItemList})).toBe(true);
    });
  });

  describe('calculateInsertedOrder', () => {
    it('should calculateInsertedOrder', () => {
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      expect(component.calculateInsertedOrder(1)).toBe(1.5);
      expect(component.calculateInsertedOrder(3)).toBe(4);

      component.totalsPageItemList = [];
      expect(component.calculateInsertedOrder(1)).toBe(0);

      component.totalsPageItemList = [netCost];
      expect(component.calculateInsertedOrder(0)).toBe(1);

      component.totalsPageItemList = [netCost, grandTotal];
      expect(component.calculateInsertedOrder(0)).toBe(2);
      expect(component.calculateInsertedOrder(1)).toBe(2);
    });
  });

  describe('createTotalsPageEditItem', () => {
    it('should createTotalsPageEditItem', () => {
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];

      let tpei = component.createTotalsPageEditItem(TotalsPageItemType.Subtotal, 1);
      expect(tpei.totalsPageItem.isSubtotal).toBe(true);
      tpei = component.createTotalsPageEditItem(TotalsPageItemType.Markup, 1);
      expect(tpei.totalsPageItem.isMarkup).toBe(true);
      tpei = component.createTotalsPageEditItem(TotalsPageItemType.Spacer, 1);
      expect(tpei.totalsPageItem.isSpacer).toBe(true);
      tpei = component.createTotalsPageEditItem(TotalsPageItemType.NetCosts, 1);
    });
  });

  describe('addTotalsPageEditItem', () => {
    it('should addTotalsPageEditItem', () => {
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      const initialArrayLength = component.totalsPageItemList.length;

      component.addTotalsPageEditItem(undefined);
      expect(component.totalsPageItemList.length).toBe(initialArrayLength);

      let tpei = component.createTotalsPageEditItem(TotalsPageItemType.Subtotal, 1);
      component.addTotalsPageEditItem(tpei);
      expect(component.totalsPageItemList.length).toBe(initialArrayLength + 1);
    });
  });

  describe('getTypeDisplayKey', () => {
    it('should getTypeDisplayKey', () => {
      expect(component.getTypeDisplayKey(netCost.totalsPageItem)).toBe("typeLabels.netCosts");
      expect(component.getTypeDisplayKey(grandTotal.totalsPageItem)).toBe("typeLabels.grandTotal");
      expect(component.getTypeDisplayKey(item2.totalsPageItem)).toBe("typeLabels.spacer");
      expect(component.getTypeDisplayKey(item1.totalsPageItem)).toBe("typeLabels.percent");
      item1.totalsPageItem.calcType = MarkupCalcType.PerHour;
      expect(component.getTypeDisplayKey(item1.totalsPageItem)).toBe("typeLabels.perHour");

      item1.totalsPageItem.calcType = MarkupCalcType.MarginPercent;
      expect(component.getTypeDisplayKey(item1.totalsPageItem)).toBe("typeLabels.margin");

      item1.totalsPageItem.calcType = MarkupCalcType.LumpSum;
      expect(component.getTypeDisplayKey(item1.totalsPageItem)).toBe("typeLabels.lumpSum");
    });
  });

  describe('totalsPageConfirmOk', () => {
    it('totalsPage Delete Confirmation ok',()=>{
      component.totalsPageConfirmOk();

      component.deleteOrDeactivate = PopupActionTypes.Delete;
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      component.totalsPageItemToDelete = item1;
      component.totalsPageConfirmOk();
      expect(component.totalsPageItemList.length).toBe(3);
    });

    it('totalsPage Deactivate Confirmation ok',()=>{
      component.deleteOrDeactivate = PopupActionTypes.Deactivate;
      item2.totalsPageItem.applyToMarkupsAndTotals = ["1"];
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      component.totalsPageItemToActiveOrDeactive = item1;
      component.totalsPageConfirmOk();

      component.totalsPageConfirmOk();
      expect(component.totalsPageItemToDelete).toBeUndefined();
    });

    it('set the Apply To  to Default while re-enable',()=>{
      component.deleteOrDeactivate = PopupActionTypes.Default;
      item1.totalsPageItem.applyToMarkupsAndTotals = ["1"];
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      component.totalsPageItemToActiveOrDeactive = item1;
      component.totalsPageConfirmOk();
      expect(item1.totalsPageItem.applyToMarkupsAndTotals).toEqual(['']);

      component.totalsPageConfirmOk();
      expect(component.totalsPageItemToDelete).toBeUndefined();
    });
  });

  describe('totalsPageConfirmCancel', () => {
    it('totalsPage delete Confirmation Cancel',() =>{
      component.totalsPageConfirmCancel();
      expect(component.totalsPageItemToDelete).toBeUndefined();
    });

    it('totalsPage deactivate Confirmation Cancel',() =>{
      component.deleteOrDeactivate = PopupActionTypes.Deactivate;
      component.totalsPageItemToActiveOrDeactive = item1;
      component.totalsPageConfirmCancel();
      expect(component.totalsPageItemToDelete).toBeUndefined();
    });

    it('set the Apply To  to Default while re-enable - Confirmation Cancel',() =>{
      component.deleteOrDeactivate = PopupActionTypes.Default;
      component.totalsPageItemToActiveOrDeactive = item1;
      component.totalsPageConfirmCancel();
      expect(component.totalsPageItemToDelete).toBeUndefined();
    });
  });

  describe('onUndoDelete', () => {
    it('on undo Delete',()=>{
      component.onUndoDelete(undefined);

      item1.totalsPageItem.isDeleted = true;
      const spy = spyOn(component.restoreItem, 'emit');
      component.onUndoDelete(item1);
      expect(spy).toHaveBeenCalled();
    });
  });
});
