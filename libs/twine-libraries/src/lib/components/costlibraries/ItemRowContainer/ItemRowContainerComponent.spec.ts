import { HttpClientModule } from "@angular/common/http"
import { FormsModule } from "@angular/forms"
import { ComponentFixture, TestBed, async } from "@angular/core/testing"
import { NgModule } from "@angular/core"
import { DomSanitizer } from "@angular/platform-browser"
import { MatIconModule, MatIconRegistry } from "@angular/material"

import { TestHelper } from "../../../../test/TestHelper"
import { LocalizationManager } from "../../../common/localization/LocalizationManager"
import { WizardSvgIconCollection } from "apps/twineui/src/assets/images/WizardSvgIconCollection"
// TODO: Uncomment when ready
/*import { CommonComponentsModule } from "common/components/CommonComponentsModule"

import { CostItem } from "app/estimating/spreadsheet/data/CostItem";
import { CostType, CostTypeFlags } from "app/estimating/spreadsheet/data/CostType";
import { EstimateItem } from "app/estimating/spreadsheet/data/EstimateItem";
import { WbsItem } from "app/estimating/spreadsheet/data/WbsItem";
import { ItemRow } from "./CostLibraryComponent"
import { ItemFormCostRowComponent } from "./ItemFormCostRowComponent"
import { ItemFormWbsRowComponent } from "./ItemFormWbsRowComponent"
*/
import { TabsComponent, TabComponent } from "../../../common/tabs/TabsComponent"
import { ItemRowContainerComponent } from "./ItemRowContainerComponent"
import { ItemVM } from "apps/twineui/src/app/viewModel/item";

xdescribe(ItemRowContainerComponent.name, () => {
  let comp: ItemRowContainerComponent;
  let fixture: ComponentFixture<ItemRowContainerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [
        TabsComponent,
        TabComponent,
        ItemRowContainerComponent,
        //ItemFormCostRowComponent,
        //ItemFormWbsRowComponent
      ],
      imports: [
        FormsModule,
        HttpClientModule,
        MatIconModule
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

    comp.item = new ItemVM();
    fixture.detectChanges();
  });

  it("should have default UI items", () => {
    const helper = new TestHelper(fixture.debugElement);
    // Must have these
    helper.mustHaveIds([comp.id, `${comp.id}-tab1`, `${comp.id}-tab2`, `${comp.id}-tab3`/*, `${comp.id}-nocost`*/, `item-more-menu-${comp.id}`]);
    // Right tab states
    expect(comp.tabsComp.tabs[0].active).toBeTruthy();
    expect(comp.tabsComp.tabs[1].active).toBeFalsy();
    expect(comp.tabsComp.tabs[2].disabled).toBeTruthy();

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

  it("can't go to 3rd tab", () => {
      comp.tabsComp.selectTab(comp.tabsComp.tabs[2]);
      fixture.detectChanges();

      expect(comp.tabsComp.tabs[0].active).toBeTruthy();
      expect(comp.tabsComp.tabs[2].active).toBeFalsy();
  });

  // TODO: Uncomment when ready
  /*it("should work with cost type item", () => {
      let costItem = new CostItem(this.library, 1);
      costItem.costType = new CostType(this.library, 1, "Name", "Code", CostTypeFlags.None);
      comp.itemRow.costItems.push(costItem);
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      // Can't have these
      helper.cantHaveIds([`${comp.id}-nocost`]);

      // More?
  });*/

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
