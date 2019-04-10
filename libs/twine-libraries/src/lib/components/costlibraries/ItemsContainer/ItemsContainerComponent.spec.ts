import { HttpClientModule } from "@angular/common/http"
import { FormsModule } from "@angular/forms"
import { ComponentFixture, TestBed, async } from "@angular/core/testing"
import { NgModule } from "@angular/core"
import { DomSanitizer } from "@angular/platform-browser"
import { MatIconModule, MatIconRegistry } from "@angular/material"

import { TestHelper } from "../../../../test/TestHelper"
import { LocalizationManager } from "../../../common/localization/LocalizationManager"
// TODO: Uncomment when ready
/*import { WizardSvgIconCollection } from "app/images/WizardSvgIconCollection"
import { CommonComponentsModule } from "common/components/CommonComponentsModule"

import { CostItem } from "app/estimating/spreadsheet/data/CostItem";
import { CostType, CostTypeFlags } from "app/estimating/spreadsheet/data/CostType";
import { EstimateItem } from "app/estimating/spreadsheet/data/EstimateItem";
import { WbsItem } from "app/estimating/spreadsheet/data/WbsItem";
import { ItemRow } from "./CostLibraryComponent"
import { ItemFormCostRowComponent } from "./ItemFormCostRowComponent"
import { ItemFormWbsRowComponent } from "./ItemFormWbsRowComponent"
*/
import { ItemsContainerComponent } from "./ItemsContainerComponent"
import { TabsComponent, TabComponent } from "../../../common/tabs/TabsComponent"
import { ItemRowContainerComponent } from "../ItemRowContainer/ItemRowContainerComponent"
import { LibraryItem } from "../../../containers/cost-library/cost-library.component";
import { TabsComponent, TabComponent } from "../../../common/tabs/TabsComponent";

xdescribe(ItemsContainerComponent.name, () => {
  let comp: ItemsContainerComponent;
  let fixture: ComponentFixture<ItemsContainerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [
        ItemsContainerComponent, ItemRowContainerComponent, TabsComponent, TabComponent
      ],
      imports: [
        FormsModule,
        HttpClientModule,
        MatIconModule
      ]
    });
  }));

  beforeEach(() => {

    fixture = TestBed.createComponent(ItemsContainerComponent);
    comp = fixture.componentInstance;

    comp.items = [new LibraryItem(1, "Test Item")];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(comp).toBeTruthy();
  });

  // TODO: More
});
