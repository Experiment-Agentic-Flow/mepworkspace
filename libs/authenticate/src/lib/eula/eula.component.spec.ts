import { PdfViewerModule } from 'ng2-pdf-viewer';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { EulaComponent } from './eula.component';
import { DxPopupModule } from 'devextreme-angular';
import { AuthFacade, LicenseFacade } from '@hcworkspace/persist';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import { Router } from '@angular/router';
import { AuthState } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { By } from '@angular/platform-browser';

describe('EulaComponent', () => {
  let component: EulaComponent;
  let fixture: ComponentFixture<EulaComponent>;
  let storeStub: Store<{ auth: AuthState }>;
  const authState: AuthState = <any>{
    token: null,
    accessToken: null,
    authenticated: true,
    selectedCustomer: null
  };

  const cookieStub = {
    get() { return null },
    set() { return null }
  };

  const authStub: AuthFacade = <any>{
    logout() { }
  }

  const routerStub: Router = <any>{
    navigate: () => { }
  }

  const licenseFacadeStub = {
    featureTerms$: of(false)
  };

  beforeEach(async(() => {
    storeStub = <any>{ select() { return of(authState); }, dispatch() { } };
    TestBed.configureTestingModule({
      imports: [DxPopupModule, RouterTestingModule, TranslocoTestingModule, DevextremeTestDoublesModule, PdfViewerModule],
      declarations: [EulaComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: CookieService, useFactory: () => cookieStub },
        { provide: Store, useFactory: () => storeStub },
        { provide: AuthFacade, useFactory: () => authStub },
        { provide: Router, useValue: routerStub },
        { provide: LicenseFacade, useFactrory: () => licenseFacadeStub}
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EulaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display eula text when TruEst_Terms flag is false', () => {
    fixture = TestBed.createComponent(EulaComponent);
    component = fixture.componentInstance;

    console.log(component.featureTerms);
    fixture.detectChanges();

    const eulaText = fixture.debugElement.query(By.css('.card-text'));
    expect(eulaText).toBeDefined();
    expect(eulaText).not.toBe(null);

    const eulaPdfText = fixture.debugElement.query(By.css('#pdf-viewer'));
    expect(eulaPdfText).toBeDefined();
    expect(eulaPdfText).not.toBe(null);
  });

  it('should accept on accept', () => {
    component.eulaAccepted = null;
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
