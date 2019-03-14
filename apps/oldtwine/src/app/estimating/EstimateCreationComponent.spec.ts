import { Location } from '@angular/common'
import { HttpClientModule } from "@angular/common/http"
import { FormsModule } from '@angular/forms'
import { ComponentFixture, TestBed, async } from "@angular/core/testing"
import { of } from "rxjs";
// Location needs it
import { RouterTestingModule } from "@angular/router/testing"


import { NgModule } from "@angular/core";
import { DomSanitizer } from "@angular/platform-browser";
import { MatIconModule, MatIconRegistry } from "@angular/material";

import { EstimateServiceClient } from "./serviceClients/EstimateServiceClient"
import { ProjectServiceClient } from "./serviceClients/ProjectServiceClient"
import { LeadEstimatorServiceClient } from "./serviceClients/LeadEstimatorServiceClient"
import { EstimateCreationComponent } from "./EstimateCreationComponent"
import { TestHelper } from "../../test/TestHelper"
import { ConnectHelper } from "common/utilities/ConnectHelper"

import { WizardSvgIconCollection } from "app/images/WizardSvgIconCollection";

import { WjInputModule } from "wijmo/wijmo.angular2.input";
import { LoadingModule } from "ngx-loading";
import { CommonComponentsModule } from "common/components/CommonComponentsModule"
import { SmartCategoryQuestionServiceClient } from "./serviceClients/SmartCategoryServiceClients"
import { SmartCategoryFieldType } from "estimating/dto/SmartCategoryFieldType"
import { NomenclatureManager } from "common/localization/NomenclatureManager"
import { LocalizationManager } from "common/localization/LocalizationManager"
import { DateTimeFormats } from "common/localization/DateTimeFormats"
import { PrimaryButtonComponent } from "common/components/buttons/PrimaryButtonComponent"

const estimateServiceStub = {
    get() {
        const data = [
            { name: "A" }
        ];
        return of(data);
    }
};

const questionServiceStub = {
    getByType(entityType: string) {
        const data = [
            { id: 1, name: "EstimateType", fieldType: SmartCategoryFieldType.MultipleChoice, lookups: [{ id: 1, name: "Budgetary" }] },
            { id: 2, name: "BaseCurrency", fieldType: SmartCategoryFieldType.MultipleChoice, lookups: [{ id: 1, name: "USD" }] }
        ];
        return of(data);
    }
};

const projectServiceStub = {
    getById(id: number) {
        const data = [
            { name: "A", id: id, unit: "GSF" }
        ];
        return of(data);
    }
};

const estimatorServiceStub = {
    get() {
        const data = [
            { name: "Estimator 1", id: 1 }
        ];
        return of(data);
    }
};

const nonEmptyString = /^(?!\s*$).+/;

describe(EstimateCreationComponent.name, () => {
    let comp: EstimateCreationComponent;
    let fixture: ComponentFixture<EstimateCreationComponent>;
    let location: Location;
    let nomenclatureManager: NomenclatureManager;
    let localizationManager: LocalizationManager;
    let dateTimeFormats: DateTimeFormats;

    // Async beforeEach (for external template)
    beforeEach(async(() => {
        // Must create these HERE
        localizationManager = new LocalizationManager();
        nomenclatureManager = new NomenclatureManager(localizationManager);
        dateTimeFormats = new DateTimeFormats(localizationManager);

        TestBed.configureTestingModule({
            declarations: [
                EstimateCreationComponent,
            ],
            imports: [
                HttpClientModule,
                RouterTestingModule,
                FormsModule,
                WjInputModule,
                LoadingModule,
                MatIconModule,
                CommonComponentsModule
            ],
            providers: [
                EstimateServiceClient,
                { provide: ProjectServiceClient, useValue: projectServiceStub },
                { provide: LeadEstimatorServiceClient, useValue: estimatorServiceStub },
                { provide: EstimateServiceClient, useValue: estimateServiceStub },
                { provide: SmartCategoryQuestionServiceClient, useValue: questionServiceStub },
                { provide: NomenclatureManager, useValue: nomenclatureManager },
                { provide: LocalizationManager, useValue: localizationManager },
                { provide: DateTimeFormats, useValue: dateTimeFormats }
            ]
        });
    }));

    // Synchronous beforeEach
    beforeEach(() => {

        WizardSvgIconCollection.register(
            TestBed.get(MatIconRegistry) as MatIconRegistry,
            TestBed.get(DomSanitizer) as DomSanitizer);

        location = TestBed.get(Location);
        fixture = TestBed.createComponent(EstimateCreationComponent);
        comp = fixture.componentInstance; // EstimateCreationComponent test instance
        fixture.detectChanges();
    });

    it("can display step 1", () => {
        const helper = new TestHelper(fixture.debugElement);
        helper.mustHaveIds(["title1", "name", "size", "unit", "type"]); //TODO: Add more Ids

        // And this by className
        const cls = "est-step-indicator";
        let el = TestHelper.findElement(fixture.debugElement, nl => nl.className === cls);
        expect(el).toBeTruthy(`${cls} isn't defined`);
        expect(el.hidden).toBeFalsy(`${cls} isn't visible`);

        // Can't have these
        helper.cantHaveIds(["previous", "nameError"]);

        // Must have right text and class
        el = helper.getElementById("title1");
        expect(el.textContent).toMatch(nonEmptyString);//(comp.nomenclature[`titleStep${comp.step}`]);

        let input = helper.getById<HTMLInputElement>("name");
        expect(input.placeholder).toMatch(nonEmptyString);//(comp.nomenclature.placeHolders.estimateName);

        input = helper.getById<HTMLInputElement>("size");
        expect(input.placeholder).toMatch(nonEmptyString);//(comp.nomenclature.placeHolders.size);

        input = helper.getById<HTMLInputElement>("unit");
        expect(input.placeholder).toMatch(nonEmptyString);//(comp.nomenclature.placeHolders.units);

        input = helper.getById<HTMLInputElement>("nextButton");
        expect(input.textContent).toMatch(nonEmptyString);//(comp.nomenclature.next);

        ["type"].forEach(name => {
            el = helper.getById<HTMLElement>(name);
            expect(input).toMatch(nonEmptyString);
        });
    });

    it("can display step 2", () => {
        comp.name.value = "Test";
        comp.next();
        fixture.detectChanges();

        const helper = new TestHelper(fixture.debugElement);
        helper.mustHaveIds(["title2", "estimator", "bidDataAndTime", "currency"]); // TODO: Add more Ids

        let el = helper.getElementById("title2");
        expect(el.textContent).toMatch(nonEmptyString);//(comp.nomenclature[`titleStep${comp.step}`]);

        let input = helper.getById<HTMLInputElement>("nextButton");
        expect(input.textContent).toMatch(nonEmptyString);//(comp.nomenclature.create);

        // Actual UI
        ["estimator"].forEach(name => {
            input = helper.getById<HTMLInputElement>(name);
            expect(input.placeholder).toMatch(nonEmptyString);
        });

        input = helper.getByClassName("date-time");
        expect(input).toBeDefined();

        input = helper.getByClassName("btn date-duration");
        expect(input).toBeDefined();

        ["currency"].forEach(name => {
            el = helper.getById<HTMLElement>(name);
            expect(el).toMatch(nonEmptyString);
        });
    });

    it("can't have duplicate", () => {
        comp.name.value = "A";
        comp.validateNameBlur();
        fixture.detectChanges();

        const helper = new TestHelper(fixture.debugElement);
        // Must have these
        helper.mustHaveIds(["nameError"]);
    });
});
