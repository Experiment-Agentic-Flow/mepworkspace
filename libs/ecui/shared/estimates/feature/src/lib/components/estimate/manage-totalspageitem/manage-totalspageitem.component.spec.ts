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
import {
  BsConfirmModalComponent,
  MoreKeys,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  UiCommonModule,
  CommandRouter,
} from '@hcworkspace/ecui/ui-common';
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
    },
  };

  const unitServiceStub = <any>{
    getUnitsMetaData() {
      return of({ items: undefined });
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        HttpClientModule,
        TranslocoLocaleModule,
        UiCommonModule,
      ],
      declarations: [ManageTotalsPageItemComponent],
      providers: [
        { provide: UnitService, useFactory: () => unitServiceStub },
        {
          provide: EstimatesConfig,
          useValue: {
            estimateURI: 'https://dev-services.trimbleplatform.ninja/estimates/estimate',
          },
        },
        {
          provide: ProjectConfig,
          useValue: {
            projectURI: 'http://service/projects',
          },
        },
        {
          provide: ActivatedRoute,
          useValue: {
            params: of({
              estimateId: 2,
              projectId: 1,
            }),
          },
        },
        { provide: ProjectService, useFactory: () => projectServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageTotalsPageItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    netCost = new TotalsPageEditItem(new TotalsPageItem('', 'nc', 'Net Costs', TotalsPageItemType.NetCosts));
    grandTotal = new TotalsPageEditItem(new TotalsPageItem('', 'gt', 'Grand Total', TotalsPageItemType.GrandTotal));
    item1 = new TotalsPageEditItem(
      new TotalsPageItem('', '1', 'item1', TotalsPageItemType.Markup, MarkupCalcType.Percent)
    );
    item2 = new TotalsPageEditItem(new TotalsPageItem('', '2', 'item2', TotalsPageItemType.Spacer));

    netCost.totalsPageItem.order = 1;
    item1.totalsPageItem.order = 2;
    item2.totalsPageItem.order = 3;
    grandTotal.totalsPageItem.order = 5; // that is a 5
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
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
    it('should update applyToMarkupsAndTotals and emit fieldChanged when applyToMarkupsAndTotals field changes', () => {
      const subtotal = new TotalsPageEditItem();
      subtotal.totalsPageItem.id = 'Id1';
      subtotal.totalsPageItem.name = 'Old Name';
      subtotal.totalsPageItem.applyToMarkupsAndTotals = ['subtotal'];
      subtotal.totalsPageItem.compoundingSubtotal = true;
      component.totalsPageItemList = [subtotal];
      component.totalsPageItem = subtotal;
      const fieldChangedSpy = jest.spyOn(component.fieldChanged, 'emit');

      const event = {
        id: 'Id1',
        fieldName: 'applyToMarkupsAndTotals',
        oldValue: ['subtotal'],
        newValue: ['subtotal1'],
      };
      component.onChangeTotalsPageItem(event);

      expect(component.totalsPageItem.totalsPageItem.applyToMarkupsAndTotals[0]).toEqual('subtotal1');
      expect(fieldChangedSpy).toHaveBeenCalledWith(event);
    });

    it('should update compoundingSubtotal and emit fieldChanged when compoundingSubtotal field changes', () => {
      const subtotal = new TotalsPageEditItem();
      subtotal.totalsPageItem.id = 'Id1';
      subtotal.totalsPageItem.compoundingSubtotal = true;
      component.totalsPageItemList = [subtotal];
      component.totalsPageItem = subtotal;
      const fieldChangedSpy = jest.spyOn(component.fieldChanged, 'emit');

      const event = { id: 'Id1', fieldName: 'compoundingSubtotal', oldValue: true, newValue: false };
      component.onChangeTotalsPageItem(event);

      expect(component.totalsPageItem.totalsPageItem.compoundingSubtotal).toBe(false);
      expect(fieldChangedSpy).toHaveBeenCalledWith(event);
    });
  });

  describe('createTotalsPageItem', () => {
    it('should add new item to list when creating totals page item by type', () => {
      const length = component.totalsPageItemList.length;
      const itemAddedSpy = jest.spyOn(component.itemAdded, 'emit');

      component.createTotalsPageItem('subtotal');
      expect(component.totalsPageItemList.length).toBe(length + 1);
      expect(component.totalsPageItemList.some((i) => i.totalsPageItem.isSubtotal)).toBe(true);

      component.createTotalsPageItem('markup');
      expect(component.totalsPageItemList.length).toBe(length + 2);
      expect(component.totalsPageItemList.some((i) => i.totalsPageItem.isMarkup)).toBe(true);

      component.createTotalsPageItem('spacer');
      expect(component.totalsPageItemList.length).toBe(length + 3);
      expect(component.totalsPageItemList.some((i) => i.totalsPageItem.isSpacer)).toBe(true);

      expect(itemAddedSpy).toHaveBeenCalledTimes(3);
    });
  });

  describe('totalsPageItemGetRowToggleInfo', () => {
    it('should return toggleIsOn false and no hideToggle when item is inactive markup', () => {
      let item = new TotalsPageEditItem();

      item.totalsPageItem.active = false;

      let result = component.totalsPageItemGetRowToggleInfo(item);

      expect(result.toggleIsOn).toBeFalsy();
      expect(result.hideToggle).toBeFalsy();
      expect(result.disableToggle).toBeFalsy();
    });

    it('should return toggleIsOn true when item is active', () => {
      let item = new TotalsPageEditItem();

      item.totalsPageItem.active = true;
      let result = component.totalsPageItemGetRowToggleInfo(item);

      expect(result.toggleIsOn).toBeTruthy();
    });

    it('should hide toggle when item type is NetCosts or GrandTotal', () => {
      let item = new TotalsPageEditItem();

      item.totalsPageItem.type = TotalsPageItemType.NetCosts;
      let result = component.totalsPageItemGetRowToggleInfo(item);
      expect(result.hideToggle).toBeTruthy();

      item.totalsPageItem.type = TotalsPageItemType.GrandTotal;
      result = component.totalsPageItemGetRowToggleInfo(item);
      expect(result.hideToggle).toBeTruthy();
    });
  });

  describe('getRowDragDropInfo', () => {
    it('should return isRowToDrag false when item is NetCosts or GrandTotal, true otherwise', () => {
      let item = new TotalsPageEditItem();

      item.totalsPageItem.type = TotalsPageItemType.NetCosts;
      let result = component.getRowDragDropInfo(item);
      expect(result.isRowToDrag).toBe(false);

      item.totalsPageItem.type = TotalsPageItemType.GrandTotal;
      result = component.getRowDragDropInfo(item);
      expect(result.isRowToDrag).toBe(false);

      item.totalsPageItem.type = TotalsPageItemType.Markup;
      result = component.getRowDragDropInfo(item);
      expect(result.isRowToDrag).toBe(true);
    });
  });

  describe('getRowDisplayInfo', () => {
    it('should return background color for subtotal and empty for other types', () => {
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
    it('should load totals page items and emit panel visibility when ToEstimate breadcrumb is clicked', () => {
      let item = new TotalsPageItem('', '');
      item.type = TotalsPageItemType.Subtotal;
      component.totalsPageItems = [item];
      const panelVisibleSpy = jest.spyOn(component.panelVisible, 'emit');

      component.breadcrumbClicked({ action: BreadcrumbAction.ToEstimate });

      expect(component.totalsPageItemList.length).toBeGreaterThan(0);
      expect(panelVisibleSpy).toHaveBeenCalledWith(false);
    });

    it('should load totals page items without emitting panel visibility when None breadcrumb is clicked', () => {
      let item = new TotalsPageItem('', '');
      item.type = TotalsPageItemType.Subtotal;
      component.totalsPageItems = [item];
      const panelVisibleSpy = jest.spyOn(component.panelVisible, 'emit');

      component.breadcrumbClicked({ action: BreadcrumbAction.None });

      expect(component.totalsPageItemList.length).toBeGreaterThan(0);
      expect(panelVisibleSpy).not.toHaveBeenCalled();
    });

    it('should load totals page items without error when panelVisible is undefined and ToEstimate is clicked', () => {
      let item = new TotalsPageItem('', '');
      item.type = TotalsPageItemType.Subtotal;
      component.totalsPageItems = [item];
      component.panelVisible = undefined;

      component.breadcrumbClicked({ action: BreadcrumbAction.ToEstimate });

      expect(component.totalsPageItemList.length).toBeGreaterThan(0);
    });
  });

  describe('invokeCommandOnRow', () => {
    it('should add duplicate item to list when duplicate command is invoked', () => {
      const itemAddedSpy = jest.spyOn(component.itemAdded, 'emit');
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      const originalId = item1.totalsPageItem.id;
      const event: { row: TotalsPageEditItem; menuItem: string } = { row: item1, menuItem: MoreKeys.Duplicate };
      component.invokeCommandOnRow(event);
      expect(component.totalsPageItemList.length).toBe(5);
      const newItems = component.totalsPageItemList.filter(
        (i) => i.totalsPageItem.id !== originalId && i !== netCost && i !== item2 && i !== grandTotal
      );
      expect(newItems.length).toBe(1);
      expect(newItems[0].totalsPageItem.id).not.toBe(originalId);
      expect(itemAddedSpy).toHaveBeenCalledWith(
        expect.objectContaining({ item: expect.objectContaining({ id: newItems[0].totalsPageItem.id }) })
      );
    });

    it('should remove item from list when delete command is invoked', () => {
      const itemDeletedSpy = jest.spyOn(component.itemDeleted, 'emit');
      component.totalsPageConfirmModal = new BsConfirmModalComponent();

      item2.totalsPageItem.applyToMarkupsAndTotals = ['1'];
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      const event: { row: TotalsPageEditItem; menuItem: string } = { row: item1, menuItem: MoreKeys.Delete };
      component.invokeCommandOnRow(event);
      expect(component.totalsPageItemList.length).toBe(3);
      expect(itemDeletedSpy).toHaveBeenCalledWith(item1.totalsPageItem);

      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      const row: { row: TotalsPageEditItem; menuItem: string } = { row: item2, menuItem: MoreKeys.Delete };
      component.invokeCommandOnRow(row);
      expect(component.totalsPageItemList.length).toBe(3);
      expect(itemDeletedSpy).toHaveBeenCalledWith(item2.totalsPageItem);
    });

    it('should remove item from list when delete command is invoked and linked item is deactivated', () => {
      item2.totalsPageItem.applyToMarkupsAndTotals = ['1'];
      item2.totalsPageItem.active = false;
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      const event: { row: TotalsPageEditItem; menuItem: string } = { row: item1, menuItem: MoreKeys.Delete };
      component.invokeCommandOnRow(event);
      expect(component.totalsPageItemList.length).toBe(3);
    });

    it('should set deleteOrDeactivate to Deactivate when deactivate command is invoked on a referenced active item', () => {
      component.totalsPageConfirmModal = new BsConfirmModalComponent();
      item2 = new TotalsPageEditItem(
        new TotalsPageItem('', '1', 'item1', TotalsPageItemType.Markup, MarkupCalcType.Percent)
      );
      item2.totalsPageItem.active = true;
      item2.totalsPageItem.applyToMarkupsAndTotals = ['1'];
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      const event: { row: TotalsPageEditItem; menuItem: string } = { row: item1, menuItem: MoreKeys.TurnOff };
      component.invokeCommandOnRow(event);
      expect(component.deleteOrDeactivate).toBe(PopupActionTypes.Deactivate);
    });

    it('should set deleteOrDeactivate to Default and set active item when re-enable command is invoked on item referencing inactive item', () => {
      component.totalsPageConfirmModal = new BsConfirmModalComponent();

      item1.totalsPageItem.active = false;
      item2.totalsPageItem.active = false;
      item2.totalsPageItem.applyToMarkupsAndTotals = ['1'];
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      const event: { row: TotalsPageEditItem; menuItem: string } = { row: item2, menuItem: MoreKeys.TurnOn };
      component.invokeCommandOnRow(event);
      expect(component.deleteOrDeactivate).toBe(PopupActionTypes.Default);
      expect(component.totalsPageItemToActiveOrDeactive).toBe(item2);
    });
  });

  describe('onRowClick', () => {
    it('should show corresponding edit panel when row is clicked based on item type', () => {
      const item = new TotalsPageEditItem();
      item.totalsPageItem.type = TotalsPageItemType.Subtotal;
      component.onRowClick({ row: item });
      expect(component.showEditSubtotalPanel).toBeTruthy();

      item.totalsPageItem.type = TotalsPageItemType.Markup;
      component.onRowClick({ row: item });
      expect(component.showEditMarkupPanel).toBeTruthy();

      item.totalsPageItem.type = TotalsPageItemType.Spacer;
      component.onRowClick({ row: item });
      expect(component.showEditSpacerPanel).toBeTruthy();

      item.totalsPageItem.type = TotalsPageItemType.NetCosts;
      component.onRowClick({ row: item });
    });
  });

  describe('rowOrderChange', () => {
    it('should reject reordering NetCosts/GrandTotal rows or to their positions, and accept valid reordering', () => {
      const fieldChangedSpy = jest.spyOn(component.fieldChanged, 'emit');
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];

      expect(
        component.rowOrderChange({ previousIndex: 0, currentIndex: 1, updatedTableRows: component.totalsPageItemList })
      ).toBe(false);
      expect(
        component.rowOrderChange({ previousIndex: 3, currentIndex: 2, updatedTableRows: component.totalsPageItemList })
      ).toBe(false);
      expect(
        component.rowOrderChange({ previousIndex: 1, currentIndex: 0, updatedTableRows: component.totalsPageItemList })
      ).toBe(false);
      expect(
        component.rowOrderChange({ previousIndex: 1, currentIndex: 4, updatedTableRows: component.totalsPageItemList })
      ).toBe(false);
      expect(fieldChangedSpy).not.toHaveBeenCalled();

      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      expect(
        component.rowOrderChange({ previousIndex: 1, currentIndex: 2, updatedTableRows: component.totalsPageItemList })
      ).toBe(true);
      expect(fieldChangedSpy).toHaveBeenCalled();
    });
  });

  describe('calculateInsertedOrder', () => {
    it('should calculate correct midpoint or boundary order when inserting item at various positions', () => {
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
    it('should create item with correct type properties when creating an edit item', () => {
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
    it('should add item to list when valid item is provided, and not change list when undefined is provided', () => {
      const itemAddedSpy = jest.spyOn(component.itemAdded, 'emit');
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      const initialArrayLength = component.totalsPageItemList.length;

      component.addTotalsPageEditItem(undefined);
      expect(component.totalsPageItemList.length).toBe(initialArrayLength);
      expect(itemAddedSpy).not.toHaveBeenCalled();

      let tpei = component.createTotalsPageEditItem(TotalsPageItemType.Subtotal, 1);
      component.addTotalsPageEditItem(tpei);
      expect(component.totalsPageItemList.length).toBe(initialArrayLength + 1);
      expect(itemAddedSpy).toHaveBeenCalledWith(expect.objectContaining({ item: tpei.totalsPageItem }));
    });
  });

  describe('getTypeDisplayKey', () => {
    it('should return correct translation key for each item type and markup calc type', () => {
      expect(component.getTypeDisplayKey(netCost.totalsPageItem)).toBe('typeLabels.netCosts');
      expect(component.getTypeDisplayKey(grandTotal.totalsPageItem)).toBe('typeLabels.grandTotal');
      expect(component.getTypeDisplayKey(item2.totalsPageItem)).toBe('typeLabels.spacer');
      expect(component.getTypeDisplayKey(item1.totalsPageItem)).toBe('typeLabels.percent');
      item1.totalsPageItem.calcType = MarkupCalcType.PerHour;
      expect(component.getTypeDisplayKey(item1.totalsPageItem)).toBe('typeLabels.perHour');

      item1.totalsPageItem.calcType = MarkupCalcType.MarginPercent;
      expect(component.getTypeDisplayKey(item1.totalsPageItem)).toBe('typeLabels.margin');

      item1.totalsPageItem.calcType = MarkupCalcType.LumpSum;
      expect(component.getTypeDisplayKey(item1.totalsPageItem)).toBe('typeLabels.lumpSum');
    });
  });

  describe('totalsPageConfirmOk', () => {
    it('should remove item from list when delete confirmation is confirmed', () => {
      component.totalsPageConfirmOk();

      const itemDeletedSpy = jest.spyOn(component.itemDeleted, 'emit');
      component.deleteOrDeactivate = PopupActionTypes.Delete;
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      component.totalsPageItemToDelete = item1;
      component.totalsPageConfirmOk();
      expect(component.totalsPageItemList.length).toBe(3);
      expect(component.totalsPageItemList).not.toContain(item1);
      expect(itemDeletedSpy).toHaveBeenCalledWith(item1.totalsPageItem);
      expect(component.deleteOrDeactivate).toBe(PopupActionTypes.None);
      expect(component.totalsPageItemToDelete).toBeUndefined();
    });

    it('should deactivate item when deactivate confirmation is confirmed', () => {
      component.deleteOrDeactivate = PopupActionTypes.Deactivate;
      item2.totalsPageItem.applyToMarkupsAndTotals = ['1'];
      item2.totalsPageItem.active = false;
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      component.totalsPageItemToActiveOrDeactive = item1;
      const fieldChangedSpy = jest.spyOn(component.fieldChanged, 'emit');

      component.totalsPageConfirmOk();

      expect(fieldChangedSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          id: item1.totalsPageItem.id,
          fieldName: 'active',
          oldValue: true,
        })
      );
      expect(component.deleteOrDeactivate).toBe(PopupActionTypes.None);
      expect(component.totalsPageItemToDelete).toBeUndefined();
    });

    it('should reset applyTo to default when re-enable confirmation is confirmed', () => {
      component.deleteOrDeactivate = PopupActionTypes.Default;
      item1.totalsPageItem.applyToMarkupsAndTotals = ['1'];
      component.totalsPageItemList = [netCost, item1, item2, grandTotal];
      component.totalsPageItemToActiveOrDeactive = item1;
      component.totalsPageConfirmOk();
      expect(item1.totalsPageItem.applyToMarkupsAndTotals).toEqual(['']);

      component.totalsPageConfirmOk();
      expect(component.totalsPageItemToDelete).toBeUndefined();
    });
  });

  describe('totalsPageConfirmCancel', () => {
    it('should clear to-delete item when cancel is pressed', () => {
      component.totalsPageConfirmCancel();
      expect(component.totalsPageItemToDelete).toBeUndefined();
    });

    it('should clear active/deactive item when cancel is pressed for deactivate confirmation', () => {
      component.deleteOrDeactivate = PopupActionTypes.Deactivate;
      item1.totalsPageItem.active = false;
      component.totalsPageItemToActiveOrDeactive = item1;
      component.totalsPageConfirmCancel();
      expect(component.totalsPageItemToDelete).toBeUndefined();
      expect(item1.totalsPageItem.active).toBe(true);
    });

    it('should clear active/deactive item when cancel is pressed for re-enable confirmation', () => {
      component.deleteOrDeactivate = PopupActionTypes.Default;
      item1.totalsPageItem.active = true;
      component.totalsPageItemToActiveOrDeactive = item1;
      component.totalsPageConfirmCancel();
      expect(component.totalsPageItemToDelete).toBeUndefined();
      expect(item1.totalsPageItem.active).toBe(false);
    });
  });

  describe('onUndoDelete', () => {
    it('should emit restoreItem when undo delete is called with a valid deleted item', () => {
      component.onUndoDelete(undefined);

      item1.totalsPageItem.isDeleted = true;
      const spy = jest.spyOn(component.restoreItem, 'emit');
      component.onUndoDelete(item1);
      expect(spy).toHaveBeenCalledWith(item1.totalsPageItem);
      expect(item1.totalsPageItem.isDeleted).toBe(false);
    });
  });
});
