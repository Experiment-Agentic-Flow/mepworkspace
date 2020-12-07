import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { BehaviorSubject, Subject } from 'rxjs';
import { SitesFacade } from '..';

import { SitesResolverService } from './sites-resolver.service';

describe('SitesResolverService', () => {
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();
    const sitesFacade: SitesFacade = <any>{
      loadSites() { },
      loadedContactsStatus$: new BehaviorSubject(false)
    };
    const storeStub = {
      dispatch() { }
    };
    TestBed.configureTestingModule({
      providers: [
        SitesResolverService,
        {provide: SitesFacade, useFactory: () => sitesFacade },
        {provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ]
    });
  });

  it('should be created', () => {
    const service: SitesResolverService = TestBed.inject(SitesResolverService);
    expect(service).toBeTruthy();
  });
});
