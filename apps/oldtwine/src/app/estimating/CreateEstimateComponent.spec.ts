import { Location } from '@angular/common'
import { HttpClientModule } from "@angular/common/http"
import { ComponentFixture, TestBed, async } from "@angular/core/testing"
// Location needs it
import { RouterTestingModule } from "@angular/router/testing"

import { EstimateServiceClient } from "./serviceClients/EstimateServiceClient"
import { CreateEstimateComponent } from "./CreateEstimateComponent"
import { TestHelper } from "../../test/TestHelper"

// Unit test for static UI
describe(CreateEstimateComponent.name, () => {
    let comp: CreateEstimateComponent;
    let fixture: ComponentFixture<CreateEstimateComponent>;
    let location: Location;

    // Async beforeEach (for external template)
    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [CreateEstimateComponent], // Declare the component
            imports: [
                HttpClientModule,
                RouterTestingModule
            ],
            providers: [
                EstimateServiceClient
            ]
        });
    }));

    // Synchronous beforeEach
    beforeEach(() => {
        location = TestBed.get(Location);
        fixture = TestBed.createComponent(CreateEstimateComponent);
        comp = fixture.componentInstance; // CreateEstimateComponent test instance
    });

    it("should display required UI items", () => {
        // Must have close button
        var res = TestHelper.findElement(fixture.debugElement, nl => nl.className === "TitleButton material-icons");
        expect(res).toBeDefined("close button");

        fixture.detectChanges();

        // Must have title and sub-title w/ right text
        ["title", "subTitle"].forEach(id => {
            var res = TestHelper.findElement(fixture.debugElement, nl => nl.id === id);
            expect(res).toBeDefined();

            const el = res as HTMLElement;
            expect(el.textContent).toContain(comp.nomenclature[id], `id=${id}`);
        });

        // Must have these w/ right text and class
        ["blank", "template", "model", "previous"].forEach(id => {
            var res = TestHelper.findElement(fixture.debugElement, nl => nl.id === id);
            expect(res).toBeDefined();

            const el = res as HTMLElement;
            expect(el.textContent).toContain(comp.nomenclature[id], `id=${id}`);

            if (id === "blank")
                expect(el.className).toBe("EstimateButton", `id=${id}`);
            else
                expect(el.className).toBe("EstimateButtonDisabled", `id=${id}`);
        });
    });
});