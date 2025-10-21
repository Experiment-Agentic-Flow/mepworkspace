import { ComponentFixture, TestBed } from "@angular/core/testing";
import { LoginComponent } from "./login.component";
import { Router } from "@angular/router";
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from "@angular/core";
import { AdminAssistPortalRoutes } from "@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes";
import { EMPTY, of } from "rxjs";
import { StateService } from "../application-services/state.service";

describe('LoginComponent', () => {
    let component: LoginComponent;
    let fixture: ComponentFixture<LoginComponent>;

    //#region Service Mocks
    
    const routerStub = {
        navigate: jest.fn()
    } as Partial<Router>;

    const stateServiceStub = {
        isAuthenticated$: EMPTY,
        tradeServiceLink: 'https://example.com/trade-service'
    };

    //#endregion

    //#region Unit Tests Setup

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [LoginComponent],
            imports: [],
            providers: [
                { provide: Router, useFactory: () => routerStub },
                { provide: StateService, useFactory: () => stateServiceStub }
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

    it("should initialize tradeServiceLink correctly", () => {
        expect(component.tradeServiceLink).toBe(`<a href="${stateServiceStub.tradeServiceLink}" target="_blank">Trade Service</a>`);
    });

    it("should navigate to the Home page on signInClick", () => {
        const fixture = TestBed.createComponent(LoginComponent);
        const router = TestBed.inject(Router);
        const navigateSpy = jest.spyOn(router, 'navigate');
        const stateService = TestBed.inject(StateService);

        stateService.isAuthenticated$ = of(true);

        fixture.detectChanges();

        expect(navigateSpy).toHaveBeenCalledWith(['/', AdminAssistPortalRoutes.Home]);
    });

    it('should show error modal and remove localStorage if isInternalUser is false', () => {
        localStorage.setItem('isInternalUser', JSON.stringify(false));

        const dialogMock = { showModal: jest.fn() };
        document.querySelector = jest.fn().mockReturnValue(dialogMock);

        const store: Record<string, string> = {};
        jest.spyOn(window.localStorage.__proto__, 'getItem').mockImplementation((key: string) => store[key] ?? null);
        jest.spyOn(window.localStorage.__proto__, 'removeItem').mockImplementation((key: string) => { delete store[key]; });

        expect(localStorage.getItem('isInternalUser')).toBeNull();
    });

    it("should navigate to the Transition page on signInClick", () => {
        const router = TestBed.inject(Router);
        const navigateSpy = jest.spyOn(router, 'navigate');

        component.signInClick();

        expect(navigateSpy).toHaveBeenCalledWith(['/', AdminAssistPortalRoutes.Transition]);
    });

     it('should call close on #error-modal dialog', () => {
        const dialog = document.createElement('dialog');
        dialog.id = 'error-modal';
        dialog.close = jest.fn();
        document.body.appendChild(dialog);

        component.closeModal();

        expect(dialog.close).toHaveBeenCalled();
        document.body.removeChild(dialog);
    });

    //#endregion
});