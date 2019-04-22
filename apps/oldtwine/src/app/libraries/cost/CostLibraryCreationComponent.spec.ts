// import { Location } from '@angular/common'
// import { HttpClientModule, HttpClient } from "@angular/common/http"
// import { FormsModule } from '@angular/forms'
// import { MatIconModule } from "@angular/material";
// import { ComponentFixture, TestBed, async } from "@angular/core/testing";
// import { of, Observable } from "rxjs";
// // Location needs it
// import { RouterTestingModule } from "@angular/router/testing";

// import { CostLibraryCreationComponent } from "app/libraries/cost/CostLibraryCreationComponent";
// import { CostLibraryCreationLogic } from "app/libraries/cost/CostLibraryCreationLogic"
// import { TestHelper } from "src/test/TestHelper";

// import { WizardSvgIconCollection } from "app/images/WizardSvgIconCollection";

// import { LoadingModule } from "ngx-loading";
// import { CommonComponentsModule } from "common/components/CommonComponentsModule";
// import { NomenclatureManager } from "common/localization/NomenclatureManager";
// import { DateTimeFormats } from "common/localization/DateTimeFormats";
// import { LocalizationManager } from "common/localization/LocalizationManager";
// import { PrimaryButtonComponent } from "common/components/buttons/PrimaryButtonComponent";
// import { ChipWbsBoxComponent } from "app/libraries/ChipWbsBoxComponent"
// import { ChipComponent, ChipTypes, Type1ChipConfig, Type2ChipConfig } from "app/libraries/ChipComponent"
// import { EstimateWbsServiceClient } from "app/estimating/serviceClients/EstimateWbsServiceClient"
// import { EstimateServiceClient } from "app/estimating/serviceClients/EstimateServiceClient"

// const nonEmptyString = /^(?!\s*$).+/;

// // Must mock these or API calls fail
// const wbsServiceStub = {
//     getSystemWbses() {
//         return of([]);
//     }
// };

// const estimateServiceStub = {
//     getCostLibraries() {
//         return of([]);
//     }
// };

// // Unit test for static UI
// describe(CostLibraryCreationComponent.name, () => {
//     let comp: CostLibraryCreationComponent;
//     let fixture: ComponentFixture<CostLibraryCreationComponent>;
//     let nomenclatureManager: NomenclatureManager;
//     let localizationManager: LocalizationManager;
//     let dateTimeFormats: DateTimeFormats;

//     // Async beforeEach (for external template)
//     beforeEach(async(() => {
//         localizationManager = new LocalizationManager();
//         nomenclatureManager = new NomenclatureManager(localizationManager);
//         dateTimeFormats = new DateTimeFormats(localizationManager);

//         TestBed.configureTestingModule({
//             declarations: [
//                 CostLibraryCreationComponent,
//                 ChipWbsBoxComponent,
//                 ChipComponent
//             ],
//             imports: [
//                 FormsModule,
//                 HttpClientModule,
//                 RouterTestingModule,
//                 MatIconModule,
//                 LoadingModule,
//                 CommonComponentsModule
//             ],
//             providers: [
//                 { provide: EstimateWbsServiceClient, useValue: wbsServiceStub },
//                 { provide: EstimateServiceClient, useValue: estimateServiceStub },
//                 { provide: NomenclatureManager, useValue: nomenclatureManager },
//                 { provide: LocalizationManager, useValue: localizationManager },
//                 { provide: DateTimeFormats, useValue: dateTimeFormats }
//             ]
//         });
//     }));

//     // Synchronous beforeEach
//     beforeEach(() => {
//         // Preconditions
//         expect(nomenclatureManager).toBeDefined();
//         expect(localizationManager).toBeDefined();
//         expect(dateTimeFormats).toBeDefined();

//         fixture = TestBed.createComponent(CostLibraryCreationComponent);
//         comp = fixture.componentInstance; // CostLibraryCreationComponent test instance
//         comp.wizardCostCenterChipConfig = new Type1ChipConfig(false);
//         comp.wizardWbsChipConfig = new Type2ChipConfig();
//         fixture.detectChanges();
//     });

//     it("can display step 1", () => {
//         const helper = new TestHelper(fixture.debugElement);
//         // Must have these
//         helper.mustHaveIds(["wizard1-title","wizard1-step-indicator", "cl-wizard-wbs","cost-center-toggle-button"]); 

//         // And this by className
//         const cls = "cost-step-indicator";
//         let el = TestHelper.findElement(fixture.debugElement, nl => nl.className === cls);
//         expect(el).toBeTruthy(`${cls} isn't defined`);
//         expect(el.hidden).toBeFalsy(`${cls} isn't visible`);

//         // Can't have these
//         helper.cantHaveIds(["previous"]);

//         // Must have right text and class
//         el = helper.getElementById("wizard1-title");
//         expect(el.textContent).toMatch(nonEmptyString);

//         let input = helper.getById<HTMLInputElement>("nextButton");
//         expect(input.textContent).toMatch(nonEmptyString);
//         expect(input.disabled).toBeFalsy();
//     });

//     it("can display step 2", () => {
//         comp.next();
//         fixture.detectChanges();

//         const helper = new TestHelper(fixture.debugElement);
//         // Dinesh: Fix this
//         helper.mustHaveIds(["wizard2-title", "wizard2-step-indicator", /*"view-radio-button", */"work-in-grid-view", "grid-view-description"]);

//         const el = helper.getElementById("wizard2-title");
//         expect(el.textContent).toMatch(nonEmptyString);

//         let input = helper.getById<HTMLInputElement>("previousButton");
//         expect(input.textContent).toMatch(nonEmptyString);
//         expect(input.disabled).toBeFalsy();

//     });

//     it("can't have duplicate", () => {
//         comp.next();
//         comp.name.value = "A";
//         comp.validateNameBlur();
//         fixture.detectChanges();
//     });
// });
