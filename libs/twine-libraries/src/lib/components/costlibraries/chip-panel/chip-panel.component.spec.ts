// import { HttpClientModule } from "@angular/common/http"
// import { FormsModule } from "@angular/forms"
// import { ComponentFixture, TestBed, async } from "@angular/core/testing"
// import { NgModule } from "@angular/core"
// import { DomSanitizer } from "@angular/platform-browser"
// import { MatIconModule, MatIconRegistry } from "@angular/material"
// import { WizardSvgIconCollection } from "app/images/WizardSvgIconCollection"

// import { TestHelper } from "../../test/TestHelper"
// import { ChipPanelComponent } from "./ChipPanelComponent"
// import { ChipComponent, ChipItem, ChipTypes, Type1ChipConfig } from "./ChipComponent"
// import { CommonComponentsModule } from "common/components/CommonComponentsModule"
// import { TextInputLogic } from "common/components/TextInputLogic"
// import { NameSearchProvider } from "common/components/autoComplete/SearchProviders"
// import { EstimateWbsDto } from "app/estimating/dto/EstimateWbs"

// describe(ChipPanelComponent.name,
//     () => {
//         let comp: ChipPanelComponent;
//         let fixture: ComponentFixture<ChipPanelComponent>;
//         let myWbses: EstimateWbsDto[] = [];

//         beforeEach(async(() => {
//             TestBed.configureTestingModule({
//                 declarations: [
//                     ChipPanelComponent,
//                     ChipComponent
//                 ],
//                 imports: [
//                     FormsModule,
//                     HttpClientModule,
//                     MatIconModule,
//                     CommonComponentsModule
//                 ],
//                 providers: [
//                 ]
//             });
//         }));

//         beforeEach(() => {

//             // NOTE: This doesn't quite work yet.  The icon collections use webpack inline
//             // loader to get the SVG, but that doesn't run in karma so the icons are empty.
//             // This results in some logged errors getting an icon by name.  Not sure how
//             // to fix, but it doesn't break the test so ignoring it for now.
//             WizardSvgIconCollection.register(
//                 TestBed.get(MatIconRegistry) as MatIconRegistry,
//                 TestBed.get(DomSanitizer) as DomSanitizer);

//             let wbs = new EstimateWbsDto();
//             wbs.id = 1;
//             wbs.name = "Wbs1";
//             myWbses.push(wbs);
//             wbs = new EstimateWbsDto();
//             wbs.id = 2;
//             wbs.name = "Wbs with a very LOOOOOOOOOONG name";
//             myWbses.push(wbs);
//             wbs = new EstimateWbsDto();
//             wbs.id = 3;
//             wbs.name = "Some Wbs";
//             myWbses.push(wbs);

//             fixture = TestBed.createComponent(ChipPanelComponent);
//             comp = fixture.componentInstance;
//             comp.id = "panel";
//             comp.config = new Type1ChipConfig(true, true);
//             comp.multiple = true;
//             fixture.detectChanges();
//         });

//         it("should have required UI items",
//             () => {
//                 expect(comp.config.isReadOnly).toBeTruthy();
//                 expect(comp.multiple).toBeFalsy();
//                 expect(comp.adding).toBeFalsy();
//                 expect(comp.itemsSearch).toBeUndefined();

//                 const helper = new TestHelper(fixture.debugElement);
//                 // Must have these
//                 helper.mustHaveIds([comp.id + "-add-button", comp.id + "-title"]);
//             });

//         it("should be able to click add button",
//             () => {
//                 setupProvider();
//                 comp.add();
//                 fixture.detectChanges();

//                 expect(comp.adding).toBeTruthy();

//                 // Must have these
//                 // TODO: Uncomment when editor is resolve
//                 //const helper = new TestHelper(fixture.debugElement);
//                 //helper.mustHaveIds([comp.id + "-editor"]);
//             });

//         // (ED - 021219)  This component changed a bit.  Not sure if this test is still relevent.  If it is, it probably needs adjusting.
//         //it("should show toggle single button for multi-row", () => {
//         //    comp.multiRowUpdator.isMultiRow = true;
//         //    fixture.detectChanges();

//         //    expect(comp.isMultiRow).toBeTruthy();
//         //    // Must have these
//         //    const helper = new TestHelper(fixture.debugElement);
//         //    helper.mustHaveIds([comp.id + "-toggle-s"]);
//         //});

//         // (ED - 021219)  This component changed a bit.  Not sure if this test is still relevent.  If it is, it probably needs adjusting.
//         //it("should be able to toggle to single row", () => {
//         //    comp.items = [{ width: 100, config: comp.config } as ChipItem, { width: 150, config: comp.config } as ChipItem];
//         //    comp.multiRowUpdator.updateMultiRow(200, comp.items);
//         //    fixture.detectChanges();

//         //    expect(comp.isMultiRow).toBeTruthy();

//         //    comp.toggle();
//         //    fixture.detectChanges();
//         //    expect(comp.isMultiRow).toBeFalsy();

//         //    // Must have these
//         //    const helper = new TestHelper(fixture.debugElement);
//         //    helper.mustHaveIds([comp.id + "-toggle-m"]);
//         //});

//         it("should be able to shift-click multiple chips", () => {
//             fixture.debugElement.styles.width = "600px";

//             myWbses.forEach(wbs => {
//                 comp.addChip(wbs, false);
//                 fixture.detectChanges();
//             });

//             comp.isExpanded = true;
//             fixture.detectChanges();

//             comp.chipClicked([comp.items[0].id, { shiftKey: true } as MouseEvent]);
//             comp.chipClicked([comp.items[2].id, { shiftKey: true } as MouseEvent]);
//             fixture.detectChanges();

//             expect(comp.items[1].isSelected).toBeTruthy();
//         });
        
//         // Helpers
//         function setupProvider() {
//             comp.searchLogic = new TextInputLogic();
//             let searchProvider = new NameSearchProvider<EstimateWbsDto>();
//             comp.searchProvider = searchProvider;
//             searchProvider.setItems(myWbses);
//         }
//     });
