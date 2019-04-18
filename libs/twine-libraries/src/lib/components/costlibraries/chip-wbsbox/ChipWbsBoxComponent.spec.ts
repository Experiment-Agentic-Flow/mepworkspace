// import { HttpClientModule } from "@angular/common/http"
// import { FormsModule } from "@angular/forms"
// import { ComponentFixture, TestBed, async } from "@angular/core/testing"
// import { NgModule } from "@angular/core"
// import { DomSanitizer } from "@angular/platform-browser"
// import { MatIconModule, MatIconRegistry } from "@angular/material"

// import { TestHelper } from "../../test/TestHelper"
// import { ChipWbsBoxComponent } from "./ChipWbsBoxComponent"
// import { ChipComponent, ChipTypes, Type2ChipConfig } from "./ChipComponent"
// import { CommonComponentsModule } from "common/components/CommonComponentsModule"

// describe(ChipWbsBoxComponent.name,
//     () => {
//         let comp: ChipWbsBoxComponent;
//         let fixture: ComponentFixture<ChipWbsBoxComponent>;

//         beforeEach(async(() => {
//             TestBed.configureTestingModule({
//                 declarations: [
//                     ChipWbsBoxComponent,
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
//             fixture = TestBed.createComponent(ChipWbsBoxComponent);
//             comp = fixture.componentInstance;
//             comp.id = "wbsbox";
//             comp.config = new Type2ChipConfig();
//             // Needed or test may fail
//             comp.itemsSource = [];
//             fixture.detectChanges();
//         });

//         //Type2 chips
//         it("should have required UI items",
//             () => {
//                 const helper = new TestHelper(fixture.debugElement);
//                 // Must have these
//                 helper.mustHaveIds([comp.id, comp.id + "-title"]);

//                 // And this by className
//                 const cls = "chip-wbsbox-title";
//                 let el = TestHelper.findElement(fixture.debugElement, nl => nl.className === cls);
//                 expect(el).toBeTruthy(`${cls} isn't defined`);
//                 expect(el.hidden).toBeFalsy(`${cls} isn't visible`);

//                 expect(comp.config.isReadOnly).toBeTruthy();
//                 expect(comp.config.useBsDropdown).toBeFalsy();
//                 expect(comp.itemsSource).toBeDefined();
//                 expect(comp.itemsSource.length).toBe(0);
//             });
//     });
