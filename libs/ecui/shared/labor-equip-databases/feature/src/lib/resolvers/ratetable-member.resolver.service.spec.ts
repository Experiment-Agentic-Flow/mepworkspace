import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { LabEqDbsFacade, RateTableMembersLoadError } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';

import { RateTableMemberResolverService } from './ratetable-member.resolver.service';
import { hot } from 'jasmine-marbles';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MockService } from 'ng-mocks';

describe('RateTableMemberResolverService', () => {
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

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      expect(subject).toBeTruthy();
    });
  });

  describe('resolve', () => {
    it('should call loadAllRateTableMembers when the selected rate table id matches the route params', fakeAsync(() => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const loadAllSpy = jest.spyOn(facadeStub, 'loadAllRateTableMembers');
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'getCurrentNavigation').mockReturnValue(<any>{});
      jest.spyOn(facadeStub, 'selectedRateTableId$', 'get').mockReturnValue(of('123'));
      jest.spyOn(facadeStub, 'selectedDbId$', 'get').mockReturnValue(of('345'));

      const route: ActivatedRouteSnapshot = <any>{};
      flush();
      subject.resolve(route, <any>{});
      expect(loadAllSpy).toHaveBeenCalled();
    }));

    it('should call loadAllRateTableMembers when no rate table id is provided', fakeAsync(() => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const loadAllSpy = jest.spyOn(facadeStub, 'loadAllRateTableMembers');
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'getCurrentNavigation').mockReturnValue(<any>{});
      jest.spyOn(facadeStub, 'selectedRateTableId$', 'get').mockReturnValue(of(undefined));
      jest.spyOn(facadeStub, 'selectedDbId$', 'get').mockReturnValue(of('345'));

      const route: ActivatedRouteSnapshot = <any>{};
      flush();
      subject.resolve(route, <any>{});
      expect(loadAllSpy).toHaveBeenCalled();
    }));

    it('should NOT perform any redirects when there is an error loading rateTableMembers ', () => {
      const loadError = RateTableMembersLoadError({ error: Error('error') });
      actions$ = hot('a', { a: loadError });

      const facadeStub = TestBed.inject(LabEqDbsFacade);
      jest.spyOn(facadeStub, 'loadAllRateTableMembers');
      jest.spyOn(facadeStub, 'rateTableMemberError$', 'get').mockReturnValue(hot('a', { a: 'error' }));
      jest.spyOn(facadeStub, 'selectedRateTableId$', 'get').mockReturnValue(of(''));
      jest.spyOn(facadeStub, 'selectedDbId$', 'get').mockReturnValue(of('345'));

      const route: ActivatedRouteSnapshot = <any>{};
      const expected$ = hot('#', null, loadError);
      expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
    });
  });
});
