import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TermsOfServiceComponent } from './terms-of-service.component';
import { Store } from '@ngrx/store';
import { AuthState } from '@hcworkspace/data-models/estimate-models';
import { AuthFacade } from '@hcworkspace/persist';
import { Router } from '@angular/router';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { CookieService } from 'ngx-cookie-service';
import { DxPopupModule } from 'devextreme-angular';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { of } from 'rxjs';

describe('TermsOfServiceComponent', () => {
  let component: TermsOfServiceComponent;
  let fixture: ComponentFixture<TermsOfServiceComponent>;
  let storeStub: Store<{ auth: AuthState }>;
  const authState: AuthState = <any>{
    token: null,
    accessToken: null,
    authenticated: true,
    selectedCustomer: null
  };

  const cookieStub = {
    get() {
      return null;
    },
    set() {
      return null;
    }
  };

  const authStub: AuthFacade = <any>{
    logout() {}
  };

  const routerStub: Router = <any>{
    navigate: () => {}
  };

  beforeEach(async(() => {
    storeStub = <any>{
      select() {
        return of(authState);
      },
      dispatch() {}
    };
    TestBed.configureTestingModule({
      imports: [DxPopupModule, RouterTestingModule, TranslocoTestingModule, DevextremeTestDoublesModule],
      declarations: [TermsOfServiceComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CookieService, useFactory: () => cookieStub },
        { provide: Store, useFactory: () => storeStub },
        { provide: AuthFacade, useFactory: () => authStub },
        { provide: Router, useValue: routerStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TermsOfServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should accept on accept', () => {
    component.termsOfServiceAccepted = null;
    component.accept();
    expect(component).toBeTruthy();
  });

  it('should log out on decline', () => {
    const auth = TestBed.get(AuthFacade);
    const spy = spyOn(auth, 'logout');

    component.decline();
    expect(spy).toHaveBeenCalled();
  });
});
