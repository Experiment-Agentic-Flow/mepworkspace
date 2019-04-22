// import { Location } from '@angular/common'
// import { HttpClientModule } from "@angular/common/http"
// import { FormsModule } from '@angular/forms'
// import { ComponentFixture, TestBed, async } from "@angular/core/testing"
// import { of } from "rxjs";
// // Location needs it
// import { RouterTestingModule } from "@angular/router/testing"

// import { NgModule } from "@angular/core";
// import { DomSanitizer } from "@angular/platform-browser";
// import { MatIconModule, MatIconRegistry } from "@angular/material";

// import { TestHelper } from "src/test/TestHelper"
// import { CostLibrariesComponent } from "./CostLibrariesComponent"
// import { CommonComponentsModule } from "common/components/CommonComponentsModule"
// import { EstimateServiceClient } from "app/estimating/serviceClients/EstimateServiceClient"

// const estimateServiceStub = {
//     getCostLibraries() {
//         const data = [
//             { name: "Sample Cost Library", id: 1 }
//         ];
//         return of(data);
//     }
// };

// describe(CostLibrariesComponent.name, () => {
//     let comp: CostLibrariesComponent;
//     let fixture: ComponentFixture<CostLibrariesComponent>;

//     // Async beforeEach (for external template)
//     beforeEach(async(() => {
//         TestBed.configureTestingModule({
//             declarations: [
//                 CostLibrariesComponent,
//             ],
//             imports: [
//                 HttpClientModule,
//                 RouterTestingModule,
//                 FormsModule,
//                 MatIconModule,
//                 CommonComponentsModule
//             ],
//             providers: [
//                 { provide: EstimateServiceClient, useValue: estimateServiceStub },
//             ]
//         });
//     }));

//     // Synchronous beforeEach
//     beforeEach(() => {
//         fixture = TestBed.createComponent(CostLibrariesComponent);
//         comp = fixture.componentInstance; // CostLibrariesComponent test instance
//         fixture.detectChanges();
//     });

//     it("should display required section UI items", () => {
//         const helper = new TestHelper(fixture.debugElement);
//         helper.mustHaveIds(["cost-libraries-title",
//             "new-library-text-button"/*,
//              TODO: Fix these breakages
//             "cost-library-card-default-image",
//             "cost-library-card-name",
//             "cost-library-card-owner-info",
//             "cost-library-card-date-info"*/]);

//         let elementTitle = helper.getElementById("cost-libraries-title");
//         expect(elementTitle.textContent).toMatch(comp.nomenclature.title);

//         let elementBsDropdown = helper.getElementById("new-library-text-button");
//         expect(elementBsDropdown.textContent).toContain(comp.menuItems[0].text);
//         expect(elementBsDropdown.textContent).toContain(comp.menuItems[1].text);
//         expect(elementBsDropdown.textContent).toContain(comp.getElementText("Generic_NewLibrary"));

//         // And this by className
//         const cls = "centerVertical";
//         let ele = TestHelper.findElement(fixture.debugElement, nl => nl.className === cls);
//         expect(ele).toBeTruthy(`${cls} isn't defined`);
//         expect(ele.hidden).toBeFalsy(`${cls} isn't visible`);
//     });
// });
