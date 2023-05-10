import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { RouterTestingModule } from '@angular/router/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [AppComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              isLogRocketEnabled$: EMPTY,
              sessionToken$: EMPTY,
            }),
        },
        {
          provide: AptrinsicService,
          useFactory: () =>
            MockService(AptrinsicService, {
              initializeGainsight: () => {},
            }),
        },
      ]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have title as 'fmsconnect'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('fmsconnect');
  });
  describe('ngOnInit', () => {
    it('should call initializeGainsight on the aptrinsicService if the session token is set', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of({
        name: 'Test-Name',
        email: 'Test-Email',
      } as SessionToken);

      const aptrinsicService = TestBed.inject(AptrinsicService);
      const initializeGainsightSpy = spyOn(aptrinsicService, 'initializeGainsight');

      const fixture = TestBed.createComponent(AppComponent);
      fixture.detectChanges();

      expect(initializeGainsightSpy).toHaveBeenCalled();
    });

    it('should not call initializeGainsight on the aptrinsicService if the session token is not set', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(null);
      const aptrinsicService = TestBed.inject(AptrinsicService);
      const initializeGainsightSpy = spyOn(aptrinsicService, 'initializeGainsight');
  
      const fixture = TestBed.createComponent(AppComponent);
      fixture.detectChanges();
  
      expect(initializeGainsightSpy).not.toHaveBeenCalled();
      });
  });

});
