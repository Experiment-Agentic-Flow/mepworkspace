import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { LabEqDbsFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import * as LabEqActions from 'libs/ecui/shared/labor-equip-databases/data-access/src/lib/+state/labeqdb.actions';

import { RatetableMemberResolverService } from './ratetable-member.resolver.service';
import { hot } from 'jasmine-marbles';

describe('RatetableMemberResolverService', () => {
  //let service: RatetableMemberResolverService;
  let subject: RatetableMemberResolverService;
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const labEqDbsFacadeStub: LabEqDbsFacade = <any>{
      loadAllRatetableMembers() { },
      get selectedRatetableId$() {
        return;
      },
      get ratetableMembersLoaded$() {
        return;
      },

      get ratetableMembersError$() {
        return;
      },
      get selectedDbId$() {
        return
      }
    };
    const routerStub: Router = <any>{ navigate() { }, getCurrentNavigation() { } };

    TestBed.configureTestingModule({
      providers: [
        RatetableMemberResolverService,
        { provide: LabEqDbsFacade, useFactory: () => labEqDbsFacadeStub },
        { provide: Router, useFactory: () => routerStub },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(RatetableMemberResolverService);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  it('should call loadAllRatetableMembers on resolve', fakeAsync(() => {
    const facadeStub = TestBed.inject(LabEqDbsFacade);
    const loadAllSpy = spyOn(facadeStub, 'loadAllRatetableMembers');
    const router = TestBed.inject(Router);
    spyOn(router, 'getCurrentNavigation').and.returnValue(<any>{});
    spyOnProperty(facadeStub, 'selectedRatetableId$').and.returnValue(of('123'));
    spyOnProperty(facadeStub, 'selectedDbId$').and.returnValue(of('345'));

    const route: ActivatedRouteSnapshot = <any>{};
    flush();
    subject.resolve(route, <any>{});
    expect(loadAllSpy).toHaveBeenCalled();
  }));

  it('should call loadAllRatetableMembers on resolve', fakeAsync(() => {
    const facadeStub = TestBed.inject(LabEqDbsFacade);
    const loadAllSpy = spyOn(facadeStub, 'loadAllRatetableMembers');
    const router = TestBed.inject(Router);
    spyOn(router, 'getCurrentNavigation').and.returnValue(<any>{});
    spyOnProperty(facadeStub, 'selectedRatetableId$').and.returnValue(of(undefined));
    spyOnProperty(facadeStub, 'selectedDbId$').and.returnValue(of('345'));

    const route: ActivatedRouteSnapshot = <any>{};
    flush();
    subject.resolve(route, <any>{});
    expect(loadAllSpy).not.toHaveBeenCalled()
  }));

  it('should NOT perform any redirects when there is an error loading ratetableMembers ', () => {
    const loadError = LabEqActions.RatetableMembersLoadError({ error: Error('error') });
    actions$ = hot('a', { a: loadError });

    const facadeStub = TestBed.inject(LabEqDbsFacade);
    spyOn(facadeStub, 'loadAllRatetableMembers');
    spyOnProperty(facadeStub, 'ratetableMembersError$').and.returnValue(hot('a', { a: 'error' }));
    spyOnProperty(facadeStub, 'selectedRatetableId$').and.returnValue(of(''));
    spyOnProperty(facadeStub, 'selectedDbId$').and.returnValue(of('345'));

    const route: ActivatedRouteSnapshot = <any>{};
    const expected$ = hot('#', null, loadError);
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
  });
});
