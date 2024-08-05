import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { LabEqDbsFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import * as LabEqActions from 'libs/ecui/shared/labor-equip-databases/data-access/src/lib/+state/labeqdb.actions';

import { RateTableMemberResolverService } from './ratetable-member.resolver.service';
import { hot } from 'jasmine-marbles';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MockService } from 'ng-mocks';

describe('RatetableMemberResolverService', () => {
  let subject: RateTableMemberResolverService;
  let actions$: Observable<any> = <any>{};
  let mepToastService: MepToastService;

  beforeEach(() => {
    const labEqDbsFacadeStub: LabEqDbsFacade = <any>{
      loadAllRateTableMembers() {},
      get selectedRateTableId$() {
        return;
      },
      get rateTableMembersLoaded$() {
        return;
      },

      get rateTableMemberError$() {
        return;
      },
      get selectedDbId$() {
        return;
      },
    };
    const routerStub: Router = <any>{ navigate() {}, getCurrentNavigation() {} };
    mepToastService = MockService(MepToastService);
    TestBed.configureTestingModule({
      providers: [
        RateTableMemberResolverService,
        { provide: LabEqDbsFacade, useFactory: () => labEqDbsFacadeStub },
        { provide: Router, useFactory: () => routerStub },
        { provide: MepToastService, useValue: mepToastService },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(RateTableMemberResolverService);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  it('should call loadAllRateTableMembers on resolve', fakeAsync(() => {
    const facadeStub = TestBed.inject(LabEqDbsFacade);
    const loadAllSpy = spyOn(facadeStub, 'loadAllRateTableMembers');
    const router = TestBed.inject(Router);
    spyOn(router, 'getCurrentNavigation').and.returnValue(<any>{});
    spyOnProperty(facadeStub, 'selectedRateTableId$').and.returnValue(of('123'));
    spyOnProperty(facadeStub, 'selectedDbId$').and.returnValue(of('345'));

    const route: ActivatedRouteSnapshot = <any>{};
    flush();
    subject.resolve(route, <any>{});
    expect(loadAllSpy).toHaveBeenCalled();
  }));

  it('should call loadAllRateTableMembers on resolve', fakeAsync(() => {
    const facadeStub = TestBed.inject(LabEqDbsFacade);
    const loadAllSpy = spyOn(facadeStub, 'loadAllRateTableMembers');
    const router = TestBed.inject(Router);
    spyOn(router, 'getCurrentNavigation').and.returnValue(<any>{});
    spyOnProperty(facadeStub, 'selectedRateTableId$').and.returnValue(of(undefined));
    spyOnProperty(facadeStub, 'selectedDbId$').and.returnValue(of('345'));

    const route: ActivatedRouteSnapshot = <any>{};
    flush();
    subject.resolve(route, <any>{});
    expect(loadAllSpy).toHaveBeenCalled();
  }));

  it('should NOT perform any redirects when there is an error loading rateTableMembers ', () => {
    const loadError = LabEqActions.RateTableMembersLoadError({ error: Error('error') });
    actions$ = hot('a', { a: loadError });

    const facadeStub = TestBed.inject(LabEqDbsFacade);
    spyOn(facadeStub, 'loadAllRateTableMembers');
    spyOnProperty(facadeStub, 'rateTableMemberError$').and.returnValue(hot('a', { a: 'error' }));
    spyOnProperty(facadeStub, 'selectedRateTableId$').and.returnValue(of(''));
    spyOnProperty(facadeStub, 'selectedDbId$').and.returnValue(of('345'));

    const route: ActivatedRouteSnapshot = <any>{};
    const expected$ = hot('#', null, loadError);
    expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
  });
});
