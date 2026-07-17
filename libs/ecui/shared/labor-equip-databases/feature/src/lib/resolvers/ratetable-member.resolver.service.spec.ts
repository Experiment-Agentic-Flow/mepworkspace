import { TestBed } from '@angular/core/testing';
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
  let actions$: Observable<any>;
  let facadeStub: LabEqDbsFacade;
  let routerStub: Router;
  let mepToastService: MepToastService;

  beforeEach(() => {
    jest.resetAllMocks();
    actions$ = <any>{};
    facadeStub = <any>{
      loadAllRateTableMembers: jest.fn(),
      setSelectedRateTableId: jest.fn(),
      get selectedRateTableId$() {
        return of('');
      },
      get rateTableMembersLoaded$() {
        return of(false);
      },
      get rateTableMemberError$() {
        return of(null);
      },
      get selectedDbId$() {
        return of('');
      },
    };
    routerStub = <any>{ navigate: jest.fn(), getCurrentNavigation: jest.fn() };
    mepToastService = MockService(MepToastService);
    TestBed.configureTestingModule({
      providers: [
        RateTableMemberResolverService,
        { provide: LabEqDbsFacade, useValue: facadeStub },
        { provide: Router, useValue: routerStub },
        { provide: MepToastService, useValue: mepToastService },
        provideMockActions(() => actions$),
      ],
    });

    subject = TestBed.inject(RateTableMemberResolverService);
    facadeStub = TestBed.inject(LabEqDbsFacade);
    routerStub = TestBed.inject(Router);
    mepToastService = TestBed.inject(MepToastService);
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(subject).toBeTruthy();
    });
  });

  describe('resolve', () => {
    it('should call loadAllRateTableMembers with selectedRateTableId when no rateTableId is present in route params', () => {
      jest.spyOn(facadeStub, 'selectedRateTableId$', 'get').mockReturnValue(of('123'));

      const route: ActivatedRouteSnapshot = <any>{};
      subject.resolve(route, <any>{});

      expect(facadeStub.loadAllRateTableMembers).toHaveBeenCalledWith('123');
      expect(routerStub.navigate).not.toHaveBeenCalled();
    });

    it('should call loadAllRateTableMembers with undefined when no rateTableId is provided and selectedRateTableId is undefined', () => {
      jest.spyOn(facadeStub, 'selectedRateTableId$', 'get').mockReturnValue(of(undefined));

      const route: ActivatedRouteSnapshot = <any>{};
      subject.resolve(route, <any>{});

      expect(facadeStub.loadAllRateTableMembers).toHaveBeenCalledWith(undefined);
      expect(routerStub.navigate).not.toHaveBeenCalled();
    });

    it('should set selectedRateTableId and navigate to the rate table route when rateTableId in route does not match selectedRateTableId', () => {
      jest.spyOn(facadeStub, 'selectedRateTableId$', 'get').mockReturnValue(of('999'));

      const route: ActivatedRouteSnapshot = <any>{ params: { rateTableId: '123' } };
      subject.resolve(route, <any>{});

      expect(facadeStub.setSelectedRateTableId).toHaveBeenCalledWith('123');
      expect(routerStub.navigate).toHaveBeenCalledWith(['labor/ratetable/123']);
      expect(facadeStub.loadAllRateTableMembers).not.toHaveBeenCalled();
    });

    it('should throw an error and show a toast notification when RateTableMembersLoadError action is dispatched', () => {
      const loadError = RateTableMembersLoadError({ error: Error('error') });
      actions$ = hot('a', { a: loadError });

      jest.spyOn(facadeStub, 'selectedRateTableId$', 'get').mockReturnValue(of(''));
      const toastErrorSpy = jest.spyOn(mepToastService, 'error');

      const route: ActivatedRouteSnapshot = <any>{};
      const expected$ = hot('#', null, loadError);
      expect(subject.resolve(route, <any>{})).toBeObservable(expected$);
      expect(toastErrorSpy).toHaveBeenCalledWith('Unable to load RateTable Members');
    });
  });
});
