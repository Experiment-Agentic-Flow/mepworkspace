import { Location } from '@angular/common'
import { HttpClientModule, HttpClient } from "@angular/common/http"
import { FormsModule } from '@angular/forms'
import { MatIconModule } from "@angular/material";
//import { By } from "@angular/platform-browser"
import { ComponentFixture, TestBed, async } from "@angular/core/testing";
import { of, Observable } from "rxjs";
// Location needs it
import { RouterTestingModule } from "@angular/router/testing";

import { ProjectTypeDto } from "./dto/ProjectType";
import { ProjectRole } from "./InvitePersonsLogic";

import { ProjectServiceClient } from "./serviceClients/ProjectServiceClient";
import { ProjectTypeServiceClient } from "./serviceClients/ProjectTypeServiceClient";
import { ProjectArchitectServiceClient } from "./serviceClients/ProjectArchitectServiceClient";
import { ProjectClientServiceClient } from "./serviceClients/ProjectClientServiceClient";
import { RoleServiceClient } from "common/serviceClients/RoleServiceClient";
import { UserServiceClient } from "common/serviceClients/UserServiceClient";
import { RoleDto } from "common/dto/Role"

import { SearchPersonComponent } from "./SearchPersonComponent";
import { InvitePersonsComponent } from "./InvitePersonsComponent";
import { ProjectCreationComponent } from "./ProjectCreationComponent";
import { TestHelper } from "../../test/TestHelper";
import { UserSystems } from "common/utilities/UserSystems";
import { ConnectHelper } from "common/utilities/ConnectHelper";

import { WizardSvgIconCollection } from "app/images/WizardSvgIconCollection";

import { WjInputModule } from "wijmo/wijmo.angular2.input";
import { LoadingModule } from "ngx-loading";
import { CommonComponentsModule } from "common/components/CommonComponentsModule";
import { NomenclatureManager } from "common/localization/NomenclatureManager";
import { DateTimeFormats } from "common/localization/DateTimeFormats";
import { LocalizationManager } from "common/localization/LocalizationManager";
import { PrimaryButtonComponent } from "common/components/buttons/PrimaryButtonComponent";
import { UserDto } from "common/dto/User";

const companyServiceStub = {
    getMembers() {
        const data = [
            { email: "user@example.com", firstName: "First", lastName: "Last", role: ConnectHelper.adminKey, title: "Architect" },
            { email: "someone@example.com", firstName: "Some", lastName: "One", role: ConnectHelper.userKey, title: "Structural Engineer" }
        ];
        return of(data);
    }
};

const projectServiceStub = {
    get() {
        const data = [
            { name: "A", isPersonal: false },
            { name: "My Project", isPersonal: true }
        ];
        return of(data);
    }
};

const typeServiceStub = {
    get() {
        const data = new Array<ProjectTypeDto>();
        let id = 1;
        ["Civil", "Commercial", "Highway", "Industrial", "Institutional", "Residential"].forEach(name => {
            data.push({ id: id++, name: name } as ProjectTypeDto);
        });
        return of(data);
    }
}

const roleServiceStub = {
    get() {
        const data: ProjectRole[] = [
            { id: 1, name: "Project Owner", nameKey: RoleDto.nameKeys.projectOwner },
            { id: 2, name: "Editor", nameKey: RoleDto.nameKeys.editor },
            { id: 3, name: "Viewer", nameKey: RoleDto.nameKeys.twineViewer },
            { id: 4, name: "Cost Library Admin", nameKey: RoleDto.nameKeys.costLibraryAdmin }
        ];
        return of(data);
    }
}

const userServiceStub = {
    get() {
        const data = [
            { email: "user@example.com", firstName: "First", lastName: "Last" },
            { email: "someone@example.com", firstName: "Some", lastName: "One" }
        ];
        return of(data);
    },

    getMe() {
        const user = new UserDto();
        user.userName = "First Last";
        user.email = "user@example.com";
        return of(user);
    },

    getMyRole() {
        return of(null);
    },

    getMyDivision() {
        return of(null);
    }
}

const architectServiceStub = {};
const clientServiceStub = {};
const nonEmptyString = /^(?!\s*$).+/;

// Unit test for static UI
// TODO: Fix HTTP 404 for images
describe(ProjectCreationComponent.name, () => {
    let comp: ProjectCreationComponent;
    let fixture: ComponentFixture<ProjectCreationComponent>;
    let location: Location;
    let userSystems: UserSystems;
    let nomenclatureManager: NomenclatureManager;
    let localizationManager: LocalizationManager;
    let dateTimeFormats: DateTimeFormats;
    // NOTE: If you add more variables here, please remember to create them in async beforeEach, and check them in sync beforeEach.

    // Async beforeEach (for external template)
    beforeEach(async(() => {
        localizationManager = new LocalizationManager();
        nomenclatureManager = new NomenclatureManager(localizationManager);
        dateTimeFormats = new DateTimeFormats(localizationManager);

        TestBed.configureTestingModule({
            declarations: [
                ProjectCreationComponent,
                InvitePersonsComponent,
                SearchPersonComponent
            ],
            imports: [
                FormsModule,
                HttpClientModule,
                RouterTestingModule,
                MatIconModule,
                WjInputModule,
                LoadingModule,
                CommonComponentsModule
            ],
            providers: [
                { provide: ProjectServiceClient, useValue: projectServiceStub },
                { provide: ProjectTypeServiceClient, useValue: typeServiceStub },
                { provide: ProjectArchitectServiceClient, useValue: architectServiceStub },
                { provide: ProjectClientServiceClient, useValue: clientServiceStub },
                { provide: NomenclatureManager, useValue: nomenclatureManager },
                { provide: LocalizationManager, useValue: localizationManager },
                { provide: DateTimeFormats, useValue: dateTimeFormats },
                { provide: RoleServiceClient, useValue: roleServiceStub },
                { provide: UserServiceClient, useValue: userServiceStub }
            ]
        });
    }));

    // Synchronous beforeEach
    beforeEach(() => {
        // Preconditions
        expect(nomenclatureManager).toBeDefined();
        expect(localizationManager).toBeDefined();
        expect(dateTimeFormats).toBeDefined();

        userSystems = TestBed.get(UserSystems);
        location = TestBed.get(Location);
        fixture = TestBed.createComponent(ProjectCreationComponent);
        comp = fixture.componentInstance; // ProjectCreationComponent test instance
        fixture.detectChanges();
    });

    it("can display step 1", () => {
        const helper = new TestHelper(fixture.debugElement);
        // Must have these
        helper.mustHaveIds(["title1", "name", "fileDiv", "code", "type"]);   // TODO: type for project types

        // And this by className
        const cls = "step-indicator center-item";
        let el = TestHelper.findElement(fixture.debugElement, nl => nl.className === cls);
        expect(el).toBeTruthy(`${cls} isn't defined`);
        expect(el.hidden).toBeFalsy(`${cls} isn't visible`);

        // Can't have these
        helper.cantHaveIds(["previous"]);

        // Use this to test child component
        //const element = fixture.debugElement.query(By.css("text-input"));
        //expect(element).toBeTruthy();

        // Must have right text and class
        el = helper.getElementById("title1");
        expect(el.textContent).toMatch(nonEmptyString);//(comp.nomenclature[`titleStep${comp.step}`]);
        // TODO: CSS class

        let input = helper.getById<HTMLInputElement>("name");
        expect(input.placeholder).toMatch(nonEmptyString);//(comp.nomenclature.placeHolders.projectName);

        input = helper.getById<HTMLInputElement>("code");
        expect(input.placeholder).toMatch(nonEmptyString);//(comp.nomenclature.placeHolders.projectCode);

        input = helper.getById<HTMLInputElement>("nextButton");
        expect(input.textContent).toMatch(nonEmptyString);//(comp.nomenclature.next);
        expect(input.disabled).toBeTruthy();

        // Must have these w/ right text and class
        /*["blank", "template", "model", "previous"].forEach(id => {
            var res = TestHelper.findElement(fixture.debugElement, nl => nl.id === id) as HTMLElement;
            if (id === "blank")
                expect(el.className).toBe("EstimateButton", `id=${id}`);
            else
                expect(el.className).toBe("EstimateButtonDisabled", `id=${id}`);
        });*/
    });

    it("can't have duplicate", () => {
        comp.name.value = "A";
        comp.validateNameBlur();
        fixture.detectChanges();

        //const helper = new TestHelper(fixture.debugElement);
        // Must have these
        //helper.mustHaveIds(["nameError"]);
    });

    it("can't set code w/o alphanumeric", () => {
        comp.code.value = "]";
        comp.validateCodeKey();
        fixture.detectChanges();

        //const helper = new TestHelper(fixture.debugElement);
        // Must have these
        //helper.mustHaveIds(["codeError"]);
    });

    it("can display step 2", () => {
        comp.name.value = "B";
        comp.next();
        fixture.detectChanges();

        const helper = new TestHelper(fixture.debugElement);
        helper.mustHaveIds(["title2", "search"]);

        const el = helper.getElementById("title2");
        expect(el.textContent).toMatch(nonEmptyString);//toContain(comp.nomenclature[`titleStep${comp.step}`]);

        let input = helper.getById<HTMLInputElement>("previousButton");
        expect(input.textContent).toMatch(nonEmptyString);//(comp.nomenclature.previous);

        input = helper.getById<HTMLInputElement>("nextButton");
        expect(input.textContent).toMatch(nonEmptyString);//(comp.nomenclature.next);
    });

    it("can display step 3", () => {
        comp.name.value = "B";
        comp.next();
        comp.next();
        fixture.detectChanges();

        const helper = new TestHelper(fixture.debugElement);
        helper.mustHaveIds(["title3", "location", "architect", "startDate", "clientName", "clientAddress", "size", "unit"]);

        const el = helper.getElementById("title3");
        expect(el.textContent).toMatch(nonEmptyString);//(comp.nomenclature[`titleStep${comp.step}`]);

        let input = helper.getById<HTMLInputElement>("nextButton");
        expect(input.textContent).toMatch(nonEmptyString);//(comp.nomenclature.create);

        ["location", "architect", "clientName", "clientAddress", "size", "unit"].forEach(name => {
            input = helper.getById<HTMLInputElement>(name);
            expect(input.placeholder).toMatch(nonEmptyString);//(comp.nomenclature.placeHolders[name]);
        });
    });
});
