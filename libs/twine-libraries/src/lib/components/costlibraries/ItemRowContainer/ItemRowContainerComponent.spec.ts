import { HttpClientModule } from "@angular/common/http"
import { FormsModule } from "@angular/forms"
import { ComponentFixture, TestBed, async } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { DomSanitizer } from "@angular/platform-browser"
import { MatIconModule, MatIconRegistry } from "@angular/material"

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
import { ItemRow, ItemRowCollections, GrandCostItem } from "../ItemRowContainer/item-row";
import { Selected } from "../ItemsContainer/ItemsContainerComponent";
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { CostTypeTemplates } from 'libs/twine-libraries/src/lib/components/costtype-row/costtype-templates';
import { CostCenterVM } from 'apps/twineui/src/app/viewModel/costcenter';
import { CostVM as CostItem } from "apps/twineui/src/app/viewModel/cost";
import { CostTypeVM } from "apps/twineui/src/app/viewModel/costtype";
import { TabsComponent } from "../../../common/tabs/TabsComponent";
import { RowHelperColors } from '../../../utils/row-helper/row-helper';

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
        { provide: TwinePersistConfigService, useValue: {costLibraryURI:"http://localhost:49792/costlibraries"}}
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
    comp.emergencyShutOffValveForTests = true;

    comp.library = new LibraryDataVM();
    comp.selected = new Selected();

    const item = new ItemVM();
    item.id = "1";
    item.description = descriptionText;

    const costType = new CostTypeVM();
    costType.code = "Lab";
    costType.name = "Labor";
    costType.id = "1";

    const cost = new CostItem();
    cost.costType = costType;

    item.costs = { Lab: cost };

    item.wbses = {};

    const wbsTypes = [];
    // TODO: Finish
    const collections = {} as ItemRowCollections;
    const itemRow = new ItemRow(item, collections, wbsTypes);

    itemRow.item = item;
    itemRow.isSelected = true;
    itemRow.isExpanded = true;
    comp.itemRow = itemRow;

    const selected = new Selected();
    selected.itemRow = itemRow;
    comp.selected = selected;

    comp.initFromInputs();

    fixture.detectChanges();
  });

  it("should have default UI items", () => {
    const helper = new TestHelper(fixture.debugElement);
    // Must have these
    helper.mustHaveIds([comp.id, `${comp.id}-tab1`, `${comp.id}-tab2`/*, `${comp.id}-nocost`*/, `irmm-${comp.item.id}`]);
    // Right tab states
    expect(comp.tabsComp.tabs[0].active).toBeTruthy();
    expect(comp.tabsComp.tabs[1].active).toBeFalsy();

    // Must have More
    // TODO: Finish
    helper.mustHaveIds([`irmm-${comp.itemRow.id}`]);
  });

  it("can go to 2nd tab", () => {
      comp.tabsComp.selectTab(comp.tabsComp.tabs[1]);
      fixture.detectChanges();

      expect(comp.tabsComp.tabs[0].active).toBeFalsy();
      expect(comp.tabsComp.tabs[1].active).toBeTruthy();
  });

  it("should reflect cost type and center selection", () => {
    // Init cost types and 2 centers
    comp.library.systemCostTypes = CostTypeTemplates.getMockCostTypes();

    const costCenters = [{id: "1", name: "East"}, {id: "2", name: "West"}];
    comp.library.costCenters = [];
    costCenters.forEach(cc => {
      let ccvm = new CostCenterVM();
      ccvm.id = cc.id;
      ccvm.name = cc.name;
      comp.library.costCenters.push(ccvm);
    });

    // Select and expand the row
    comp.itemRow.isExpanded = true;
    comp.selected.itemRow = comp.itemRow;

    const helper = new TestHelper(fixture.debugElement);

    // Cost tab should have nocost
    let elem = helper.getById(`${comp.id}-nocost`);
    expect(elem).toBeDefined();

    // Select 1 cost type
    let costType = comp.library.systemCostTypes[0];

    let costItems = new Array<CostItem>();
    comp.library.costCenters.forEach(costCenter =>{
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

    // and it should have 2 cost rows
    comp.itemRow.loadItemRowCostItems(costItems);
    //comp.itemRow.loadItemRowGrandCostItems(grandItems);
    fixture.detectChanges();

    helper.cantHaveIds([`${comp.id}-nocost`]);
    helper.mustHaveIds(["crow-0", "crow-1"]); // TODO: , "grow-0", "grow-1"

    // Deselect the type and it should have no cost rows
    comp.itemRow.loadItemRowCostItems();
    fixture.detectChanges();

    //helper.mustHaveIds([`${comp.id}-nocost`]);
    //helper.cantHaveIds(["crow-0", "crow-1"]); // TODO:, "grow-0", "grow-1"
    
    // Reselect the type but deselect centers
    comp.itemRow.loadItemRowCostItems(costItems);
    comp.itemRow.showTheseCostCenters(undefined);

    fixture.detectChanges();
    //helper.cantHaveIds([`${comp.id}-nocost`]);
  });

  it("should have right background colors", () => {
    expect(comp.bgColor).toBe(RowHelperColors.newState);

    comp.item.code = "ABC";
    expect(comp.bgColor).toBe(RowHelperColors.default);

    comp.onMouseEnter();
    expect(comp.bgColor).toBe(RowHelperColors.hover);

    comp.onExpandCollapseClick();
    expect(comp.bgColor).toBe(RowHelperColors.hilite);
  });

  /* TODO: Finish
  it("should work with WBS type item", () => {
      this.itemRows[0].wbsItems.push(new WbsItem(this.library, 1, "WBS"));
      comp.tabsComp.selectTab(comp.tabsComp.tabs[1]);
      fixture.detectChanges();

      //const helper = new TestHelper(fixture.debugElement);
      // More?
  });*/

  // TODO: Tests for delete/duplcate?
});
