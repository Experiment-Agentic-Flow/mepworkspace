import { ComponentFixture, TestBed } from "@angular/core/testing";
import { HomeComponent } from "./home.component";
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from "@angular/core";
import { AdminAssistPortalRoutes } from "@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes";
import { MepAuthenticateFacade } from "@hcworkspace/shared-platform-mep-authenticate-data-access";
import { MockService } from 'ng-mocks';

describe('HomeComponent', () => {
    let component: HomeComponent;
    let fixture: ComponentFixture<HomeComponent>;

    //#region Service Mocks

    const mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
        logout: jest.fn()
    });

    //#endregion

    //#region Unit Tests Setup

     beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [HomeComponent],
            imports: [],
            providers: [
                { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub }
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

    it("should emit the logout event from facade on onSignOutClick", () => {
        const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
        const logOutSpy = jest.spyOn(mepAuthenticateFacade, 'logout');

        component.onSignOutClick();

        expect(logOutSpy).toHaveBeenCalledWith(AdminAssistPortalRoutes.Transition);
    });

    //#endregion
});