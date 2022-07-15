import { TestBed, inject } from '@angular/core/testing';
import { HttpinterceptService } from './httpintercept.service';
import { AuthFacade } from '@hcworkspace/ecui/twine-persist';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('HttpinterceptService', () => {

  beforeEach(() => {
    const authFacade: AuthFacade = <any> {
      token$: of()
    }

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init()],
      providers: [
        HttpinterceptService,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AuthFacade, useFactory: () => authFacade}
      ]
    });
  });

  it('should be created', inject([HttpinterceptService], () => {
    const subject = TestBed.get(HttpinterceptService);
    expect(subject).toBeTruthy();
  }));

  it('should include authentication credentials for all http requests', () => {
    const authFacade = TestBed.get(AuthFacade);
    authFacade.token$ = of('auth-token');

    const nextHandlerStub = { handle: ()=>{} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(of());

    const fakeRequest = <any>{
      clone(request) { return ({...request}); }
    };

    let translation: TranslocoService = TestBed.get(TranslocoService);
    let activeLangSpyOn = spyOn(translation, 'getActiveLang');
    activeLangSpyOn.and.returnValue('fr-CH' as any);

    const subject = TestBed.get(HttpinterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(()=>{}, ()=> {});

  });

  it('should include license credentials for all http requests when present', () => {
    const authFacade = TestBed.get(AuthFacade);
    authFacade.token$ = of('auth-token');

    const nextHandlerStub = { handle: ()=>{} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(of());
    const fakeRequest = <any>{
      clone(request) { return ({...request}); }
    };

    let translation: TranslocoService = TestBed.get(TranslocoService);
    let activeLangSpyOn = spyOn(translation, 'getActiveLang');
    activeLangSpyOn.and.returnValue('de-CH' as any);

    const subject = TestBed.get(HttpinterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(()=>{}, ()=> {});

  });

  it('should NOT log authentication http request failures', () => {
    const nextHandlerStub = { handle: ()=>{} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(throwError(new HttpErrorResponse({ status: 401 })));

    const fakeRequest = <any>{
      clone(request) { return ({...request}); }
    };

    const subject = TestBed.get(HttpinterceptService);
    subject.intercept(fakeRequest, <any>nextHandlerStub).subscribe(()=>{}, ()=> {});
  });

  it('should log all non authentication related http request failures', () => {
    const nextHandlerStub = { handle: ()=>{} };
    nextHandlerStub.handle = jasmine.createSpy('handle').and.returnValue(throwError(new HttpErrorResponse({ status: 500 })));

    const subject = TestBed.get(HttpinterceptService);
    subject.intercept(<any>{ clone() {}}, <any>nextHandlerStub).subscribe(()=>{}, ()=> {});
  });
});
