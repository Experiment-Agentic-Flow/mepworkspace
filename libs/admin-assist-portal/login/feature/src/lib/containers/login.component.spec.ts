import { ComponentFixture, TestBed } from "@angular/core/testing";
import { LoginComponent } from "./login.component";
import { Router } from "@angular/router";
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from "@angular/core";
import { AdminAssistPortalRoutes } from "@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes";
import { MepAuthenticateFacade } from "@hcworkspace/shared-platform-mep-authenticate-data-access";
import { EMPTY, of } from "rxjs";
import { MockService } from 'ng-mocks';

describe('LoginComponent', () => {
    let component: LoginComponent;
    let fixture: ComponentFixture<LoginComponent>;

    //#region Service Mocks
    
    const routerStub = {
        navigate: jest.fn()
    } as Partial<Router>;
    
    const mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
        isAuthenticated$: EMPTY
    });

    //#endregion

    //#region Unit Tests Setup

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [LoginComponent],
            imports: [],
            providers: [
                { provide: Router, useFactory: () => routerStub },
                { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub }
            ],
            schemas:[CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
        }).compileComponents();

        fixture = TestBed.createComponent(LoginComponent);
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

    it("should initialize copyright years correctly", () => {
        const currentYear = new Date().getFullYear();
        expect(component.copyrightStartYear).toBe(2018);
        expect(component.copyrightCurrentYear).toBe(currentYear);
    });

    it("should navigate to the Transition page on signInClick if isAuthenticated is false", () => {
        const router = TestBed.inject(Router);
        const navigateSpy = jest.spyOn(router, 'navigate');
        const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);

        mepAuthenticateFacade.isAuthenticated$ = of(false);

        component.signInClick();

        expect(navigateSpy).toHaveBeenCalledWith(['/', AdminAssistPortalRoutes.Transition]);
    });

    it("should navigate to the Home page on signInClick if isAuthenticated is true", () => {
        const router = TestBed.inject(Router);
        const navigateSpy = jest.spyOn(router, 'navigate');
        const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);

        mepAuthenticateFacade.isAuthenticated$ = of(true);

        component.signInClick();

        expect(navigateSpy).toHaveBeenCalledWith(['/', AdminAssistPortalRoutes.Home]);
    });

    //#endregion
});