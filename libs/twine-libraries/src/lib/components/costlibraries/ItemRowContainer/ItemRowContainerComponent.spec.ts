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
import { ItemRow, ItemRowCollections } from "../ItemRowContainer/item-row";
import { Selected } from "../ItemsContainer/ItemsContainerComponent";
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";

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

    comp.library = new LibraryDataVM();
    comp.selected = new Selected();

    comp.item = new ItemVM();
    comp.item.id = "1";

    const wbsTypes = [];
    // TODO: Finish
    const collections = {} as ItemRowCollections;
    const itemRow = new ItemRow(comp.item, collections, wbsTypes);

    comp.item.description = descriptionText;
    comp.itemRow = itemRow;

    fixture.detectChanges();
  });

  it("should have default UI items", () => {
    console.log("comp.id=" + comp.id);
    const helper = new TestHelper(fixture.debugElement);
    // Must have these
    helper.mustHaveIds([comp.id, `${comp.id}-tab1`, `${comp.id}-tab2`, `${comp.id}-tab3`/*, `${comp.id}-nocost`*/, `irmm-${comp.item.id}`]);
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

  it("should reflect cost center changes", () => {
    console.log("TODO: Finish")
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
