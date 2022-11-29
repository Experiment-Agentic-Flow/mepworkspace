import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jasmine-marbles';
import { of } from 'rxjs';

import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { CtuiAssembliesStateService } from './ctui-assemblies-state.service';

describe('CtuiAssembliesStateService', () => {
  const licenseFacade = <any>{
    featureFlagData$: of(),
  };
  beforeEach(() => {
    const customerFacadeStub = {
      get selectedCustomerId$() {
        return of('accountId');
      },
    } as CustomerFacade;

    const applicationSettingsFacadeStub = {
      get applicationSettings$() {
        return of({});
      },
    } as ApplicationSettingsFacade;

    TestBed.configureTestingModule({
      providers: [
        CtuiAssembliesStateService,
        { provide: ContentProviderFactory, useValue: {} },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(CtuiAssembliesStateService);
    expect(subject).toBeTruthy();
  });

  describe('selectedCustomerId$', () => {
    it('should provide the selectedCustomerId', () => {
      const subject = TestBed.inject(CtuiAssembliesStateService);
      const emits = [];
      subject.selectedCustomerId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('accountId');
    });
  });

  describe('applicationSettings$', () => {
    it('should provide the applicationSettings', () => {
      const subject = TestBed.inject(CtuiAssembliesStateService);
      const emits = [];
      subject.applicationSettings$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({});
    });
  });

  describe('isSplitPriceLaborEnabled$', () => {
    [true, false].forEach((value) =>
      it('should provide value (${value}) based on TruEst_DEV_PriceLabourUnit feature flag', () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_DEV_PriceLabourUnit: value } });
        const subject = TestBed.inject(CtuiAssembliesStateService);

        expect(subject.isSplitPriceLaborEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('access3DViewer$', () => {
    [true, false].forEach((value) =>
      it('should provide value (${value}) based on CT_Access3DViewer feature flag', () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { CT_Access3DViewer: value } });
        const subject = TestBed.inject(CtuiAssembliesStateService);

        expect(subject.access3DViewer$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

});
