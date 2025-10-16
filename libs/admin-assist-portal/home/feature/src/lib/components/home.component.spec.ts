import { ComponentFixture, TestBed } from "@angular/core/testing";
import { HomeComponent } from "./home.component";
import { Router } from "@angular/router";
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from "@angular/core";
import { AdminAssistPortalRoutes } from "@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes";

describe('HomeComponent', () => {
    let component: HomeComponent;
    let fixture: ComponentFixture<HomeComponent>;

    //#region Service Mocks
    
    const routerStub = {
        navigate: jest.fn()
    } as Partial<Router>;

    //#endregion

    //#region Unit Tests Setup

     beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [HomeComponent],
            imports: [],
            providers: [
                { provide: Router, useFactory: () => routerStub }
            ],
            schemas:[CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
        }).compileComponents();

        fixture = TestBed.createComponent(HomeComponent);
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

    it("should navigate to the Login page on onSignOutClick", () => {
        const router = TestBed.inject(Router);
        const navigateSpy = jest.spyOn(router, 'navigate');

        component.onSignOutClick();

        expect(navigateSpy).toHaveBeenCalledWith(['/', AdminAssistPortalRoutes.login]);
    });

    //#endregion
});