import { TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { SitesFacade } from '../..';
import { SitesService } from '../sites.service';

import { SitesEffects } from './sites.effects';

describe('SitesEffects', () => {
  let actions$: Observable<any>;
  let effects: SitesEffects;

  const toastServiceStub = <any>{
    error(message: string) {}
  };

  const sitesFacadeStub = <any>{
    get sites$() { return of([]) },
    get loadedSitesStatus$() { return of(false) }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        SitesEffects,
        { provide: ToastService, useFactory: () => toastServiceStub },
        provideMockActions(() => actions$),
        {
          provide: SitesService,
          useValue: {
            getContacts: jasmine.createSpy(),      
          }
        },
        { provide: SitesFacade, useFactory: () => sitesFacadeStub}
      ]
    });

    effects = TestBed.inject(SitesEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });
});
