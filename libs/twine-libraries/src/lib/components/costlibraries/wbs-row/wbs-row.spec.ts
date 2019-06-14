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
import { WbsRowComponent } from "./wbs-row"
import { WbsTypeVM } from "apps/twineui/src/app/viewModel/wbstype";
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { ItemVM } from "apps/twineui/src/app/viewModel/item";

// TODO: Fix it
xdescribe(WbsRowComponent.name, () => {
  let comp: WbsRowComponent;
  let fixture: ComponentFixture<WbsRowComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [
        WbsRowComponent,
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

    fixture = TestBed.createComponent(WbsRowComponent);
    comp = fixture.componentInstance;

    // Have to set up these inputs
    comp.library = new LibraryDataVM();
    comp.library.systemWbsTypes = [];
    comp.item = new ItemVM();
    comp.item.wbses = {};
    comp.wbsType = new WbsTypeVM();
    fixture.detectChanges();
  });

  xit("should have default UI items", () => {
    const helper = new TestHelper(fixture.debugElement);
    // Must have these
    helper.mustHaveIds([`wbsType${comp.wbsType.id}`]);
  });
});
