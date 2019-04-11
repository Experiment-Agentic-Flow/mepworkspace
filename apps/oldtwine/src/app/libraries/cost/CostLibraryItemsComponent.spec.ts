// import { Location } from '@angular/common'
// import { HttpClientModule, HttpClient } from "@angular/common/http"
// import { FormsModule } from '@angular/forms'
// import { MatIconModule } from "@angular/material";
// import { ComponentFixture, TestBed, async } from "@angular/core/testing";
// import { of, Observable } from "rxjs";
// // Location needs it
// import { RouterTestingModule } from "@angular/router/testing";

// import { TestHelper } from "src/test/TestHelper";

// import { WizardSvgIconCollection } from "app/images/WizardSvgIconCollection";
// import { ScrollingModule } from "@angular/cdk-experimental/scrolling";
// import { ScrollDispatchModule } from "@angular/cdk/scrolling";
// import { CommonComponentsModule } from "common/components/CommonComponentsModule";

// import { EstimateItemServiceClient } from "app/estimating/serviceClients/EstimateItemServiceClient";
// import { CostLibraryItemsComponent } from "app/libraries/cost/CostLibraryItemsComponent";
// import { ItemFormItemRowComponent } from "app/libraries/cost/ItemFormItemRowComponent";
// import { ItemRowContainerComponent } from "app/libraries/cost/ItemRowContainerComponent";
// import { ItemFormCostRowComponent } from "app/libraries/cost/ItemFormCostRowComponent";
// import { ItemFormWbsRowComponent } from "app/libraries/cost/ItemFormWbsRowComponent";
// import { ItemRow } from "app/libraries/cost/CostLibraryComponent";
// import { EstimateItem } from "app/estimating/spreadsheet/data/EstimateItem";
// import { Estimate } from 'app/estimating/spreadsheet/data/Estimate';

// const estimateItemClientStub = {}

// // Unit test for static UI
// describe(CostLibraryItemsComponent.name, () => {
//     let comp: CostLibraryItemsComponent;
//     let fixture: ComponentFixture<CostLibraryItemsComponent>;

//     // Async beforeEach (for external template)
//     beforeEach(async(() => {
//         TestBed.configureTestingModule({
//             declarations: [
//                 CostLibraryItemsComponent,
//                 ItemFormItemRowComponent,
//                 ItemRowContainerComponent,
//                 ItemFormCostRowComponent,
//                 ItemFormWbsRowComponent
//             ],
//             imports: [
//                 FormsModule,
//                 HttpClientModule,
//                 RouterTestingModule,
//                 MatIconModule,
//                 ScrollingModule,
//                 ScrollDispatchModule,
//                 CommonComponentsModule
//             ],
//             providers: [
//                 { provide: EstimateItemServiceClient, useValue: estimateItemClientStub }
//             ]
//         });
//     }));

//     // Synchronous beforeEach
//     beforeEach(() => {
//         fixture = TestBed.createComponent(CostLibraryItemsComponent);
//         comp = fixture.componentInstance; // CostLibraryItemsComponent test instance
//         fixture.detectChanges();
//     });

//     it("must have required UI items", () => {
//         const helper = new TestHelper(fixture.debugElement);
//         // Must have these
//         helper.mustHaveIds(["itemsContainer"]);
//     });

//     it("can add and expand an item", () => {
//         comp.library = new Estimate(0);
//         comp.addItem();
//         fixture.detectChanges();

//         expect(comp.itemRows).toBeDefined();
//         expect(comp.itemRows.length).toBe(1);
//         expect(comp.itemRows[0].showDetails).toBeTruthy();
//         expect(comp.itemRows[0].isSelected).toBeTruthy();
//     });

//     it("must expand 1st item as selected", () => {
//         let items = new Array<ItemRow>();
//         for (let i = 0; i < 2; i++) {
//             let id = 1 + i;
//             let item = new EstimateItem(this.library, id);
//             item.itemCode = `Item Code ${id}`;
//             item.description = `Desc ${id}`;

//             let itemRow = new ItemRow(item);
//             items.push(itemRow);
//         }
//         comp.itemRows = items;
//         comp.expandFirstRow();
//         fixture.detectChanges();

//         expect(comp.itemRows[0].showDetails).toBeTruthy();
//         expect(comp.itemRows[0].isSelected).toBeTruthy();
//         expect(comp.itemRows[1].showDetails).toBeFalsy();
//         expect(comp.itemRows[1].isSelected).toBeFalsy();
//     });
// });
