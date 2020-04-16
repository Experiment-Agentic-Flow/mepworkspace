import { HttpClientModule } from "@angular/common/http"
import { FormsModule } from "@angular/forms"
import { ComponentFixture, TestBed, async } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { DomSanitizer } from "@angular/platform-browser"
import { MatIconModule, MatIconRegistry } from "@angular/material/icon";

import { TestHelper } from "../../../../test/TestHelper"
import { WizardSvgIconCollection } from "apps/twineui/src/assets/images/WizardSvgIconCollection"
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { WbsRowComponent } from "../wbs-row/wbs-row"
import { ItemFormItemRowComponent } from "../item-form-item-row/item-form-item-row.component"
import { ItemFormCostRowComponent } from "../item-form-cost-row/item-form-cost-row.component"
import { ItemFormGrandRowComponent } from "../item-form-grand-row/item-form-grand-row.component"
import { TwineCommonModule } from "../../../common/twine-common.module"
import { ItemRowContainerComponent } from "./ItemRowContainerComponent"
import { ItemVM } from "apps/twineui/src/app/viewModel/item";
import { ItemRow, ItemRowCollections, ItemUpdate, GrandCostItem } from "../ItemRowContainer/item-row";
import { Expanded } from "../ItemsContainer/ItemsContainerComponent";
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { CostTypeTemplates } from 'libs/twine-libraries/src/lib/components/cost-types/cost-type-row/cost-type-templates';
import { CostCenterVM } from 'apps/twineui/src/app/viewModel/costcenter';
import { CostVM as CostItem, CostVM } from "apps/twineui/src/app/viewModel/cost";
import { RowHelperColors } from '../../../utils/row-helper/row-helper';
import { WbsTypeVM } from "apps/twineui/src/app/viewModel/wbstype"
import { Key } from "@grapecity/wijmo"
import { SimpleChange } from "@angular/core"
import { CostTypeVM } from "apps/twineui/src/app/viewModel/costtype"
import { UnitDto } from "apps/twineui/src/app/dto/unit-dto"
import { of } from "rxjs"
import { MoreKeys } from "../../../common/MoreMenuComponent"

describe(ItemRowContainerComponent.name, () => {
  let comp: ItemRowContainerComponent;
  let fixture: ComponentFixture<ItemRowContainerComponent>;
  const descriptionText = "Concrete Slab";

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [
        ItemRowContainerComponent,
        ItemFormItemRowComponent,
        ItemFormGrandRowComponent,
        ItemFormCostRowComponent,
        WbsRowComponent
      ],
      imports: [
        FormsModule,
        HttpClientModule,
        MatIconModule,
        RouterTestingModule,
        TwineCommonModule
      ],
      providers: [
        { provide: TwinePersistConfigService, useValue: { costLibraryURI: "http://localhost:49792/costlibraries" } }
      ]
    });
  }));

  beforeEach(() => {

    // NOTE: This doesn't quite work yet.  The icon collections use webpack inline
    // loader to get the SVG, but that doesn't run in karma so the icons are empty.
    // This results in some logged errors getting an icon by name.  Not sure how
    // to fix, but it doesn't break the test so ignoring it for now.
    WizardSvgIconCollection.register(
      TestBed.get(MatIconRegistry) as MatIconRegistry,
      TestBed.get(DomSanitizer) as DomSanitizer);

    fixture = TestBed.createComponent(ItemRowContainerComponent);
    comp = fixture.componentInstance;

    comp.library = new LibraryDataVM();
    comp.expanded = new Expanded();

    const item = new ItemVM();
    item.id = "1";

    const mockCostTypes = CostTypeTemplates.getMockCostTypes();

    // set up inputs and outputs
    // const fieldChanged = new EventEmitter<object>();
    const systemCostTypes = mockCostTypes;//: CostType[] = [];
    const itemColumnInfos = undefined; // yes, undefined
    const updated$ = undefined

    const wbsTypes = [];
    const costCenters = [];
    const formulas = [];
    const units = [];

    const collections: {
      wbsTypes: WbsTypeVM[];
      costCenters: CostCenterVM[];
      systemCostTypes: CostTypeVM[];
      formulas: { id: string, name: string }[];
      units: UnitDto[];
    } = { wbsTypes: wbsTypes, costCenters: costCenters, systemCostTypes: systemCostTypes, formulas: formulas, units: units };

    comp.itemRow = new ItemRow(item, collections, wbsTypes);

    comp.item.description = descriptionText;
    const itemRow = new ItemRow(item, collections, wbsTypes);

    item.description = descriptionText;
    item.takeOffUnit = "each";
    item.code = "abc123";
    item.costs = {};

    const cost = new CostItem();
    cost.rate = 100;
    cost.costType = systemCostTypes[0];
    item.costs[systemCostTypes[0].code] = cost;

    comp.itemRow = itemRow;
    comp.itemColumnInfos = itemColumnInfos;

    comp.ngOnChanges({
      itemRow: new SimpleChange(undefined, itemRow, true),
      itemColumnInfos: new SimpleChange(undefined, itemColumnInfos, true),
      systemCostTypes: new SimpleChange(undefined, systemCostTypes, true),
      updated$: new SimpleChange(undefined, updated$, true)
    });

    fixture.detectChanges();
  });

  it("should have right id for existing row", () => {
    // Collapsed by default
    expect(comp.id).toBe(`irc${comp.item.id}`);

    // Expand
    comp.expanded.itemRow = comp.itemRow;
    fixture.detectChanges();
    expect(comp.id).toBe(`irc${comp.item.id}exp`);
  });

  it("should have right id for new row", () => {
    comp.item.id = "test_item_id";
    // New row must be expanded
    comp.expanded.itemRow = comp.itemRow;
    fixture.detectChanges();
    expect(comp.id).toBe(`irc${comp.item.id}exp`);
  });

  // it("should have default UI items", () => {
  //   const helper = new TestHelper(fixture.debugElement);

  //   // Select and expand the row
  //   //comp.itemRow.isExpanded = true;
  //   comp.expanded.itemRow = comp.itemRow;
  //   fixture.detectChanges();

  //   // Must have these
  //   helper.mustHaveIds([comp.id, `${comp.id}-tab1`, `${comp.id}-tab2`/*, `${comp.id}-nocost`*/, `irmm-${comp.item.id}`]);
  //   // Right tab states: Disabled since item is new
  //   expect(comp.tabsComp.tabs[0].disabled).toBeTruthy()
  //   expect(comp.tabsComp.tabs[1].disabled).toBeTruthy()

  //   // Must have More
  //   // TODO: Finish
  //   helper.mustHaveIds([`irmm-${comp.itemRow.id}`]);
  // });

  it("can go to 2nd tab", () => {
    // Select and expand the row
    //comp.itemRow.isExpanded = true;
    comp.item.code = "ABC";
    comp.expanded.itemRow = comp.itemRow;
    fixture.detectChanges();

    comp.tabsComp.selectTab(comp.tabsComp.tabs[1]);
    fixture.detectChanges();

    expect(comp.tabsComp.tabs[0].active).toBeFalsy();
    expect(comp.tabsComp.tabs[1].active).toBeTruthy();
    expect(comp.tabsComp.tabs[0].disabled).toBeFalsy()
    expect(comp.tabsComp.tabs[1].disabled).toBeFalsy()
  });

  it("should reflect cost type and center selection", () => {
    // Init cost types and 2 centers
    comp.library.systemCostTypes = CostTypeTemplates.getMockCostTypes();

    const costCenters = [{ id: "1", name: "East" }, { id: "2", name: "West" }];
    comp.library.costCenters = [];
    costCenters.forEach(cc => {
      let ccvm = new CostCenterVM();
      ccvm.id = cc.id;
      ccvm.name = cc.name;
      comp.library.costCenters.push(ccvm);
    });

    // Select and expand the row
    //comp.itemRow.isExpanded = true;
    comp.expanded.itemRow = comp.itemRow;

    fixture.detectChanges();
    const helper = new TestHelper(fixture.debugElement);

    // Cost tab should have nocost
    // let elem = helper.getById(`${comp.id}-nocost`);
    // expect(elem).toBeDefined();

    // Select 1 cost type
    let costType = comp.library.systemCostTypes[0];

    let costItems: CostItem[] = [];
    comp.library.costCenters.forEach(costCenter => {
      const costItem = new CostItem();
      costItem.costType = costType;
      costItem.costCenter = costCenter;
      costItems.push(costItem);
    });

    // TODO: Finish
    /*let grandItems = new Array<GrandCostItem>();
    comp.library.costCenters.forEach(costCenter =>{
      const grandItem = new GrandCostItem();
      grandItem.total = 100;
      grandItem.costCenter = costCenter;
      grandItems.push(grandItem);
    });*/

    comp.itemRow.showTheseCostCenters(comp.library.costCenters);
    // and it should have 2 cost rows
    comp.itemRow.loadItemRowCostItems(costItems);
    //comp.itemRow.loadItemRowGrandCostItems(grandItems);
    fixture.detectChanges();

    expect(comp.itemRow.costItems.length).toBe(comp.library.costCenters.length);

    //helper.cantHaveIds([`${comp.id}-nocost`]);
    // helper.mustHaveIds(["crow-0", "crow-1"]); // TODO: , "grow-0", "grow-1"

    // Deselect the type and it should have no cost rows
    comp.itemRow.loadItemRowCostItems();
    fixture.detectChanges();

    //helper.mustHaveIds([`${comp.id}-nocost`]);
    //  helper.cantHaveIds(["crow-0", "crow-1"]); // TODO:, "grow-0", "grow-1"

    // Reselect the type but deselect centers
    comp.itemRow.loadItemRowCostItems(costItems);
    comp.itemRow.showTheseCostCenters(undefined);

    fixture.detectChanges();
    // helper.mustHaveIds([`${comp.id}-nocost`]);
  });

  it("should have right background colors", () => {
    expect(comp.bgColor).toBe(RowHelperColors.default);

    comp.item.code = "ABC";
    expect(comp.bgColor).toBe(RowHelperColors.default);

    comp.onMouseEnter();
    expect(comp.bgColor).toBe(RowHelperColors.hover);

    comp.onExpandCollapseClick();
    expect(comp.bgColor).toBe(RowHelperColors.default);
  });

  /* TODO: Finish
  it("should work with WBS type item", () => {
      this.itemRows[0].wbsItems.push(new WbsItem(this.library, 1, "WBS"));
      comp.tabsComp.selectTab(comp.tabsComp.tabs[1]);
      fixture.detectChanges();

      //const helper = new TestHelper(fixture.debugElement);
      // More?
  });*/

  it('should return selected hier wbs types', () => {
    comp.library.systemWbsTypes = new Array<WbsTypeVM>();
    comp.selectedChipWbsTypes = new Array<WbsTypeVM>();
    comp.selectedChipWbsTypes = [];

    let selectedChip = new WbsTypeVM();
    selectedChip.id = "100";
    selectedChip.name = "wbsType 1";
    selectedChip.isJobCostCategory = false;
    selectedChip.isOnline = true;
    comp.selectedChipWbsTypes.push(selectedChip);

    let wbs = new WbsTypeVM();
    wbs.id = "1";
    wbs.name = "wbsType 1";
    wbs.parentId = '100'
    comp.library.systemWbsTypes.push(wbs);

    wbs = new WbsTypeVM();
    wbs.id = "2";
    wbs.name = "wbsType 2";
    wbs.parentId = '1'
    comp.library.systemWbsTypes.push(wbs);
    comp.selectedHierWbsTypes;

    expect(comp.selectedHierWbsTypes.length).toBe(1);

    // else part
    comp.library.systemWbsTypes = [];
    comp.selectedHierWbsTypes;

    expect(comp.selectedHierWbsTypes.length).toBe(0);
  })

  it('should return selected flat wbs types', () => {
    comp.library.systemWbsTypes = new Array<WbsTypeVM>();
    comp.selectedChipWbsTypes = new Array<WbsTypeVM>();
    comp.selectedChipWbsTypes = [];

    let selectedChip = new WbsTypeVM();
    selectedChip.id = "100";
    selectedChip.name = "wbsType 1";
    selectedChip.isJobCostCategory = false;
    selectedChip.isOnline = true;
    comp.selectedChipWbsTypes.push(selectedChip);

    let wbs = new WbsTypeVM();
    wbs.id = "1";
    wbs.name = "wbsType 1";
    wbs.parentId = '100'
    comp.library.systemWbsTypes.push(wbs);

    wbs = new WbsTypeVM();
    wbs.id = "2";
    wbs.name = "wbsType 2";
    wbs.parentId = '1'
    comp.library.systemWbsTypes.push(wbs);

    comp.selectedFlatWbsTypes;

    expect(comp.selectedFlatWbsTypes.length).toBe(0);

    // else part
    comp.library.systemWbsTypes = [];
    comp.selectedFlatWbsTypes;

    expect(comp.selectedFlatWbsTypes.length).toBe(1);
  })

  it('should collapse Wbs lists', () => {
    const spy = spyOn(comp.collapseChildWbsLists, 'next');
    comp.collapseWbsLists('');
    expect(spy).toHaveBeenCalled();
  })

  it('should not allow to expand if item row has error', () => {
    comp.itemRow.errorIds.length = 1;

    let event = { keyCode: Key.Enter } as KeyboardEvent;
    comp.onExpandKeyUp(event);

    expect(comp.expanded.isExpanded).toBe(false);
  })

  it('else part - should not allow to expand with item row details', () => {
    comp.expanded.itemRow = comp.itemRow;
    comp.itemRow.item.code = '1001';

    let event = { keyCode: Key.Space } as KeyboardEvent;
    comp.onExpandKeyUp(event);

    expect(comp.expanded.isExpanded).toBe(false);
  })

  it('should not allow to expand if invalid key pressed', () => {
    let event = { keyCode: Key.Up } as KeyboardEvent;
    comp.onExpandKeyUp(event);

    expect(comp.expanded.isExpanded).toBe(false);
  })

  it('on Resize tab heights', () => {
    comp.expanded.itemRow = comp.itemRow;
    comp.ngOnChanges({
      itemRow: new SimpleChange(undefined, comp.itemRow, true),
      itemColumnInfos: new SimpleChange(undefined, comp.itemColumnInfos, true),
      updated$: new SimpleChange(undefined, comp.updated$, true)
    });

    comp.item.code = "ABC";
    comp.expanded.itemRow = comp.itemRow;
    fixture.detectChanges();
    comp.tabsComp.selectTab(comp.tabsComp.tabs[1]);
    comp.onResize();
    expect(comp.expanded.isExpanded).toBe(true);

    // Else part
    comp.expanded.itemRow = undefined;
    comp.onResize();
    expect(comp.expanded.isExpanded).toBe(false);
  })

  it('should all cost centers are unselected', () => {
    const item = new ItemVM();
    item.id = "1";
    item.costs = { costTypeCode: new CostVM() }

    let costCenter = new CostCenterVM();
    costCenter.name = "East";
    comp.itemRow.collections.costCenters.push(costCenter);

    comp.allCostsCentersAreUnselected;
    expect(comp.itemRow.collections.costCenters.length).toBeGreaterThan(0);
    expect(comp.allCostsCentersAreUnselected).toBe(false);

    comp.itemRow.loadItemRowCostItems([]);
    comp.allCostsCentersAreUnselected;

    comp.itemRow.collections.costCenters = [];
    comp.allCostsCentersAreUnselected;
    expect(comp.itemRow.collections.costCenters.length).toBe(0);
  })

  it('should not allow add menu items if changes as undefined', () => {
    comp.ngOnChanges({
      itemRow: new SimpleChange(undefined, undefined, true),
      itemColumnInfos: new SimpleChange(undefined, undefined, true),
      updated$: new SimpleChange(undefined, undefined, true)
    });
    expect(comp.expanded.isExpanded).toBe(false);
  })

  it('should update item', () => {
    const update = new ItemUpdate<ItemVM>();
    update.item = comp.item;
    update.fieldName = 'id';
    comp.updated$ = of(update);
    comp.initFromUpdated();

    expect(comp.menuItems[0].visible).toBe(true);
    expect(comp.item.isNewlyAdded).toBe(true);

    // Else part
    update.item = new ItemVM();
    comp.updated$ = of(update);
    comp.initFromUpdated();

    expect(update.item).not.toEqual(comp.item);

    update.item = comp.item;
    update.fieldName = 'code';
    comp.updated$ = of(update);
    comp.initFromUpdated();

    expect(update.item).toEqual(comp.item);
  })

  it('should set collapse or expand state', () => {
    comp.setCollapseExpandState(true);
    expect(comp.expanded.itemRow).toBe(comp.itemRow);

    // Else part
    comp.setCollapseExpandState(false);
    expect(comp.expanded.itemRow).toBe(null);
  })

  it('should click duplicate from more button', () => {
    spyOn(comp.itemDuplicated, 'emit');
    spyOn(comp.itemDeleted, 'emit');
    comp.moreClicked(MoreKeys.Duplicate);

    // Else part
    comp.itemRow = undefined;
    comp.moreClicked(MoreKeys.Duplicate);
    comp.moreClicked('invalidkey');
    expect(comp.itemDuplicated.emit).toHaveBeenCalled();
  })

  it('should click delete from more button', () => {
    spyOn(comp.itemDeleted, 'emit');
    comp.item.pendingDelete = true;
    comp.moreClicked(MoreKeys.Delete);
    expect(comp.itemDeleted.emit).toHaveBeenCalled();
  })

  it('should change focus', () => {
    comp.focusChanged(comp.itemRow, true);

    comp.focusChanged(comp.itemRow, false);

    // TODO: Expectation
  })

  it('should on change cost item field', () => {
    const cost = new CostItem();
    cost.rate = 100;
    spyOn(comp.fieldChanged, 'emit');
    comp.costItemFieldChanged(comp.itemRow, cost, {});
    expect(comp.fieldChanged.emit).toHaveBeenCalled();
  })

  it('should on change grand cost item field', () => {
    const cost = new GrandCostItem();
    cost.total = 100;
    spyOn(comp.fieldChanged, 'emit');
    comp.grandCostItemFieldChanged(comp.itemRow, cost, {});
    expect(comp.fieldChanged.emit).toHaveBeenCalled();
  })

  it('should change item field', () => {
    spyOn(comp.fieldChanged, 'emit');
    let change: object = { 'values': { 'fieldName': 'id' }, 'item': { 'id': '1' } };
    comp.itemFieldChanged(comp.itemRow, change);
    expect(comp.fieldChanged.emit).toHaveBeenCalled();

    comp.expanded.itemRow = comp.itemRow;
    change = { 'values': { 'fieldName': 'costTypes' }, 'item': { 'id': '1' } };
    comp.itemFieldChanged(comp.itemRow, change);

    change = { 'values': { 'fieldName': 'unit' }, 'item': { 'id': '1' } };
    comp.itemFieldChanged(comp.itemRow, change);
    expect(comp.fieldChanged.emit).toHaveBeenCalled();
  })

  it('should expand on mouse enter', () => {
    comp.expanded.itemRow = comp.itemRow;
    comp.onMouseEnter();

    expect(comp.expanded.itemRow).toBe(comp.itemRow);
  })

  it('should expand on mouse leave', () => {
    comp.onMouseLeave();
    expect(comp.expanded.itemRow).not.toBe(comp.itemRow);

    // Else part
    comp.expanded.itemRow = comp.itemRow;
    comp.onMouseLeave();
    expect(comp.expanded.itemRow).toBe(comp.itemRow);
  })
});
