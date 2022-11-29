import { TestBed } from '@angular/core/testing';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { hot } from 'jasmine-marbles';
import { of } from 'rxjs';

import { AssembliesContentProviderFactory } from '../services/factories/assemblies-content-provider.factory';
import { AssembliesStateService } from './assemblies-state.service';

describe('AssembliesStateService', () => {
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

    const licenseFacade = <any>{
      featureFlagData$: of(),
    };

    TestBed.configureTestingModule({
      providers: [
        AssembliesStateService,
        { provide: AssembliesContentProviderFactory, useValue: {} },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacade }
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssembliesStateService);
    expect(subject).toBeTruthy();
  });

  describe('selectedCustomerId$', () => {
    it('should provide the selectedCustomerId', () => {
      const subject = TestBed.inject(AssembliesStateService);
      const emits = [];
      subject.selectedCustomerId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('accountId');
    });
  });

  describe('applicationSettings$', () => {
    it('should provide the applicationSettings', () => {
      const subject = TestBed.inject(AssembliesStateService);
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
        const subject = TestBed.inject(AssembliesStateService);

        expect(subject.isSplitPriceLaborEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('access3DViewer$', () => {
    [true, false].forEach((value) =>
      it('should provide value (${value}) based on CT_Access3DViewer feature flag', () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { CT_Access3DViewer: value } });
        const subject = TestBed.inject(AssembliesStateService);

        expect(subject.access3DViewer$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

});
