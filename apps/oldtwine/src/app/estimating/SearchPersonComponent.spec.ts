// import { HttpClientModule } from "@angular/common/http";
// import { FormsModule } from "@angular/forms";
// import { ComponentFixture, TestBed, async } from "@angular/core/testing";
// import { NgModule } from "@angular/core";
// import { DomSanitizer } from "@angular/platform-browser";
// import { MatIconModule, MatIconRegistry } from "@angular/material";

// import { TestHelper } from "../../test/TestHelper"
// import { InputLabelComponent } from "../../common/components/InputLabelComponent"
// import { SearchPersonLogic } from "./SearchPersonLogic"
// import { SearchPersonComponent } from "./SearchPersonComponent"
// import { WizardSvgIconCollection } from "../../app/images/WizardSvgIconCollection";
// import { LocalizationManager } from "../../common/localization/LocalizationManager"

// describe(SearchPersonComponent.name,
//     () => {
//         let comp: SearchPersonComponent;
//         let fixture: ComponentFixture<SearchPersonComponent>;
//         //let locMgr: LocalizationManager;
        
//         beforeEach(async(() => {
//             TestBed.configureTestingModule({
//                 declarations: [
//                     SearchPersonComponent,
//                     InputLabelComponent
//                 ],
//                 imports: [
//                     FormsModule,
//                     HttpClientModule,
//                     MatIconModule
//                 ],
//                 providers: [
//                     //{ provide: LocalizationManager, useValue: locMgr }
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

//             //locMgr = new LocalizationManager();
//             fixture = TestBed.createComponent(SearchPersonComponent);
//             comp = fixture.componentInstance;
//             comp.searchPersonLogic = new SearchPersonLogic();
//             comp.id = "search";
//             fixture.detectChanges();
//         });

//         it("should have required UI items",
//             () => {
//                 const helper = new TestHelper(fixture.debugElement);
//                 // Must have these
//                 helper.mustHaveIds(["searchBar"]);

//                 helper.testByClassName<HTMLElement>("flexColumnStatic svg-size");
                
//                 const clsName = "flexColumnFill text-input";
//                 const el = helper.testByClassName<HTMLInputElement>(clsName);
//                 expect(el.disabled).toBeFalsy(`Class element '${clsName}' disabled`);
//             });

//         it("can search", () => {
//             comp.searchPersonLogic.init([
//                 { firstName: "Ed", lastName: "Downs", userName: "Ed Downs", email: "ed_downs@trimble.com" },
//                 { firstName: "Eric", lastName: "Neff", userName: "Eric Neff", email: "eric_neff@trimble.com" },
//                 { firstName: "Kathy", lastName: "Davies", userName: "Kathy Davies", email: "kathy_davies@trimble.com" }]);

//             comp.input = "d";
//             fixture.detectChanges();

//             let cnt = 0;
//             const el = TestHelper.findElement(fixture.debugElement, nl => nl.id === "searchDropDown") as HTMLElement;
//             for (let i = 0; i < el.childNodes.length; i++) {
//                 const c = el.childNodes[i];
//                 if (c.nodeName === "DIV")
//                     cnt++;
//             }
//             expect(cnt).toBe(2, `No. of searching 'd' not 2`);
//         });
//     });
