import { ComponentFixture, TestBed } from "@angular/core/testing";
import { DistributorBranchesComponent } from "./distributor-branches.component";
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from "@angular/core";

describe('DistributorBranchesComponent', () => {
    let component: DistributorBranchesComponent;
    let fixture: ComponentFixture<DistributorBranchesComponent>;

    //#region Unit Tests Setup

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [DistributorBranchesComponent],
            imports: [],
            providers: [],
            schemas:[CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
        }).compileComponents();

        fixture = TestBed.createComponent(DistributorBranchesComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    afterEach(() => {
        jest.clearAllMocks(); 
    });

    //#endregion

    //#region Tests

    it("should create the component", () => {
        expect(component).toBeTruthy()
    });

    //#endregion
});