import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { customerFacadeStub, mepAuthenticateFacadeStub } from 'apps/livecount/stubs/servicesStubs';

import { CurentUserComponent } from './curent-user.component';

describe('CurentUserComponent', () => {
    let component: CurentUserComponent;
    let fixture: ComponentFixture<CurentUserComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [CurentUserComponent],
            imports: [TranslocoTestingModule],
            providers: [
                { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
                { provide: CustomerFacade, useFactory: () => customerFacadeStub },
                { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(CurentUserComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should have default values', (done) => {
        expect(component.currentUserPopupVisible).toBeFalsy();
        expect(component.clickedInside).toBeFalsy();
        component.isAuthenticated$.subscribe(isAuth => {
            expect(isAuth).toBeTruthy();
            done();
        });
        component.userName$.subscribe(username => {
            expect(username).toBe('user name');
            done();
        })
    });

    it('should open curent user popover', () => {
        expect(component.currentUserPopupVisible).toBeFalsy();
        component.openPopover();
        expect(component.currentUserPopupVisible).toBeTruthy();
    });

    it('should close all popovers', () => {
        expect(component.currentUserPopupVisible).toBeFalsy();
        component.openPopover();
        expect(component.currentUserPopupVisible).toBeTruthy();
        component.closeAllPopups();
        expect(component.currentUserPopupVisible).toBeFalsy();
    });

    it('should set "clickedInside = true" on the click event inside of component', () => {
        expect(component.clickedInside).toBeFalsy();

        let clickEvent = new MouseEvent('click', {});
        fixture.nativeElement.dispatchEvent(clickEvent);

        expect(component.clickedInside).toBeTruthy();
    });

    it('should close curent user popover when click outside of component', () => {
        component.currentUserPopupVisible = true;

        expect(component.clickedInside).toBeFalsy();

        let clickEvent = new MouseEvent('click', {});
        document.dispatchEvent(clickEvent);

        expect(component.clickedInside).toBeFalsy();
        expect(component.currentUserPopupVisible).toBeFalsy();
    });

    it('should call "mepAuthenticateFacade.logout()" on logout', () => {
        component.logout();
        expect(mepAuthenticateFacadeStub.logout).toHaveBeenCalled();
    });
});
