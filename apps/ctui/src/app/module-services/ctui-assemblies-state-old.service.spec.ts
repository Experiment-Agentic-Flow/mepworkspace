import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

import { ContentProviderFactoryOld } from '../services/factories/content-provider.factory';
import { CtuiAssembliesStateServiceOld } from './ctui-assemblies-state.service';
import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';

describe('CtuiAssembliesStateServiceOld', () => {
  let featureFlagsFacade: FeatureFlagsFacade;
  beforeEach(() => {
    featureFlagsFacade = MockService(FeatureFlagsFacade);
    featureFlagsFacade.featureFlagData$ = EMPTY;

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
        CtuiAssembliesStateServiceOld,
        { provide: ContentProviderFactoryOld, useValue: {} },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        { provide: FeatureFlagsFacade, useValue: featureFlagsFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(CtuiAssembliesStateServiceOld);
    expect(subject).toBeTruthy();
  });

  describe('selectedCustomerId$', () => {
    it('should provide the selectedCustomerId', () => {
      const subject = TestBed.inject(CtuiAssembliesStateServiceOld);
      const emits = [];
      subject.selectedCustomerId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('accountId');
    });
  });

  describe('applicationSettings$', () => {
    it('should provide the applicationSettings', () => {
      const subject = TestBed.inject(CtuiAssembliesStateServiceOld);
      const emits = [];
      subject.applicationSettings$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({});
    });
  });

  describe('access3DViewer$', () => {
    [true, false].forEach((value) =>
      it('should always be false - to be removed at a later date', () => {
        const featureFlagsFacadeStub = TestBed.inject(FeatureFlagsFacade) as FeatureFlagsFacade;
        featureFlagsFacadeStub.featureFlagData$ = hot('a', { a: { CT_Access3DViewer: value } });
        const subject = TestBed.inject(CtuiAssembliesStateServiceOld);

        expect(subject.access3DViewer$).toBeObservable(hot('a', { a: false }));
      })
    );
  });
});
