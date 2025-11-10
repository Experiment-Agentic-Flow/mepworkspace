import { ComponentFixture, TestBed } from "@angular/core/testing";
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from "@angular/core";
import { BranchSearchComponent } from "./branch-search.component";

describe('BranchSearchComponent', () => {
    let component: BranchSearchComponent;
    let fixture: ComponentFixture<BranchSearchComponent>;

    //#region Unit Tests Setup

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [BranchSearchComponent],
            imports: [],
            providers: [],
            schemas:[CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
        }).compileComponents();

        fixture = TestBed.createComponent(BranchSearchComponent);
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