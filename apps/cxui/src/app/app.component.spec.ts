import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, EMPTY } from 'rxjs';
import { By } from '@angular/platform-browser';
import { FlexLayoutModule } from '@angular/flex-layout';

import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import * as LogRocket from 'logrocket';

import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/ui';

import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let subject: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init(), FlexLayoutModule, RouterTestingModule],
      declarations: [AppComponent, MockComponent(SpinnerDirective)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              isLogRocketEnabled$: EMPTY,
              sessionToken$: EMPTY,
              logout() {
                return true;
              },
            }),
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AppComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();
    router = TestBed.inject(Router);
    router.initialNavigation();

    const linkElement = document.createElement('link');
    document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(linkElement);
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'ConstructionXchange'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('ConstructionXchange');
  });

  it('should call logout', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const logoutSpy = spyOn(mepAuthenticateFacade, 'logout').and.callFake(() => { });
    app.logout();
    expect(logoutSpy).toHaveBeenCalled();
  });

  it('should enable LogRocket', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.sessionToken$ = of({
      name: 'test',
      email: 'test',
      uuid: 'test',
      expires: 'test',
      accessToken: 'test',
      jwt: 'test',
      roles: [],
    });
    mepAuthenticateFacade.isLogRocketEnabled$ = of(true);

    const fixture = TestBed.createComponent(AppComponent);

    const initSpy = spyOn(LogRocket, 'init').and.callFake(() => { });
    const identifySpy = spyOn(LogRocket, 'identify').and.callFake(() => { });

    fixture.detectChanges();

    expect(initSpy).toHaveBeenCalled();
    expect(identifySpy).toHaveBeenCalled();
  });

  it('should not enable LogRocket when isLogRocketEnabled is false', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.sessionToken$ = of({
      name: 'test',
      email: 'test',
      uuid: 'test',
      expires: 'test',
      accessToken: 'test',
      jwt: 'test',
      roles: [],
    });
    mepAuthenticateFacade.isLogRocketEnabled$ = of(false);

    const fixture = TestBed.createComponent(AppComponent);

    const initSpy = spyOn(LogRocket, 'init').and.callFake(() => { });
    const identifySpy = spyOn(LogRocket, 'identify').and.callFake(() => { });

    fixture.detectChanges();

    expect(initSpy).not.toHaveBeenCalled();
    expect(identifySpy).not.toHaveBeenCalled();
  });

  describe('busy spinner', () => {
    it('should show a large spinner when showBusy$ is true', () => {
      subject.showBusy$ = of(true);
      fixture.detectChanges();
      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

      expect(spinner.mepSpinner).toBeTruthy();
      expect(spinner.mepSpinnerSize).toEqual('large');
      expect(spinner.mepSpinnerPosition).toEqual('centre');
    });

    it('should not show a spinner when when showBusy$ is false', () => {
      subject.showBusy$ = of(false);
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

      expect(spinner.mepSpinner).toBeFalsy();
    });
  });
});
