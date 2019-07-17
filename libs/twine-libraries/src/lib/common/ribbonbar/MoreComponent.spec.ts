// import { ComponentFixture, TestBed, async } from "@angular/core/testing"
// import { CUSTOM_ELEMENTS_SCHEMA } from "@angular/core"
// import { By } from '@angular/platform-browser';

// import { MoreComponent } from "./MoreComponent"

// // Unit test for static UI
// describe("MoreComponent", () => {
//     let comp: MoreComponent;
//     let fixture: ComponentFixture<MoreComponent>;

//     // Async beforeEach (for external template)
//     beforeEach(async(() => {
//         TestBed.configureTestingModule({
//             declarations: [MoreComponent], // Declare the component
//             // Need this to supress tool-group error
//             // TODO: How to test it?
//             schemas: [CUSTOM_ELEMENTS_SCHEMA]
//         });
//     }));

//     // Synchronous beforeEach
//     beforeEach(() => {
//         fixture = TestBed.createComponent(MoreComponent);

//         comp = fixture.componentInstance; // MoreComponent test instance

//         //console.log(`fixture.debugElement: native id=${fixture.debugElement.nativeElement.id}, name=${fixture.debugElement.name}`);
//     });

//     it("should display More", () => {
//         fixture.detectChanges();
//         //console.log(`el.textContent=${el.textContent}`);

//         // Query by CSS element selector doesn't work, have to find it by id
//         // Hm, this works now
//         var res = fixture.debugElement.query(By.css('#more'));
//         expect(res).toBeDefined();
//         const el = res.nativeElement as HTMLElement;
//         // English only
//         expect(el.textContent).toContain("More");
//     });
// });
