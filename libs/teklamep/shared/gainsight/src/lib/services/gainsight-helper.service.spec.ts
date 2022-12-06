/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { DataSharingService, TeklamepSharedDataSharingModule } from '@hcworkspace/teklamep/shared/data-sharing';
import { UserInfoState } from '@hcworkspace/teklamep/shared/state';
import { BehaviorSubject } from 'rxjs';
import { GainsightAccount, GainsightHelper, IdentifyService } from '../..';
import { AptrinsicService } from './aptrinsic.service';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { UserDetails } from '@hcworkspace/teklamep/shared/user-info';

describe('GainsightHelperService', () => {
  let service: GainsightHelper;
  const gsAccount: GainsightAccount = {
    id: 'testId',
    name: 'testName',
    Program: 'testProgram',
  };
  const gsKey = 'testKey';
  const mockedBoundObject = 'testBoundObject';

  let mockedStore: MockStore<{
    userInfo: UserInfoState;
  }>;

  const mockedState = {
    userInfo: {
      user: undefined,
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedDataSharingModule],
      providers: [
        AptrinsicService,
        DataSharingService,
        IdentifyService,
        GainsightHelper,
        provideMockStore({ initialState: mockedState }),
      ],
    });

    mockedStore = TestBed.inject<Store<{ userInfo: UserInfoState }>>(Store) as MockStore<{
      userInfo: UserInfoState;
    }>;
    service = TestBed.inject(GainsightHelper);
    service.consent = new BehaviorSubject(undefined);
  });

  [
    { consentValue: 'true', showModalCalls: 0, gainsightCalls: 1, emittedConsentValue: true },
    { consentValue: 'false', showModalCalls: 0, gainsightCalls: 0, emittedConsentValue: undefined },
    { consentValue: '', showModalCalls: 1, gainsightCalls: 0, emittedConsentValue: undefined },
    { consentValue: undefined, showModalCalls: 0, gainsightCalls: 0, emittedConsentValue: undefined },
  ].forEach((testCase) => {
    it('setupDataSharing', () => {
      const spy = spyOn(service as any, 'setupGainsight');
      let emittedConsent = undefined;
      spyOn((service as any).dataSharingService, 'showModal');
      service.consent.subscribe((consent) => {
        emittedConsent = consent;
      });

      service.setupDataSharing(gsKey, gsAccount, testCase.consentValue, mockedBoundObject);

      expect(spy).toHaveBeenCalledTimes(testCase.gainsightCalls);
      expect((service as any).dataSharingService.showModal).toHaveBeenCalledTimes(testCase.showModalCalls);
      expect(emittedConsent).toEqual(testCase.emittedConsentValue);
    });
  });

  [
    { consentValue: true, gainsightCalls: 1 },
    { consentValue: false, gainsightCalls: 0 },
  ].forEach((testCase) => {
    it('setupDataSharing consent subscribe', () => {
      window['newrelic'] = { noticeError: () => {} };
      (service as any).dataSharingService.consent = new BehaviorSubject(testCase.consentValue);

      var setupSpy = spyOn(service as any, 'setupGainsight');
      spyOn((service as any).aptrinsicService, 'shouldTrackData');
      let emittedConsent = undefined;
      spyOn((service as any).dataSharingService, 'showModal');
      service.consent.subscribe((consent) => {
        emittedConsent = consent;
      });

      service.setupDataSharing(gsKey, gsAccount, 'false', mockedBoundObject);

      expect(setupSpy).toHaveBeenCalledTimes(testCase.gainsightCalls);
      expect((service as any).aptrinsicService.shouldTrackData).toHaveBeenCalledWith(testCase.consentValue);
      expect(emittedConsent).toEqual(testCase.consentValue);
    });
  });

  [
    { consentValue: true, gainsightCalls: 1 },
    { consentValue: false, gainsightCalls: 0 },
  ].forEach((testCase) => {
    it('setupDataSharing consent subscribe null boundObject', () => {
      window['newrelic'] = { noticeError: () => {} };
      (service as any).dataSharingService.consent = new BehaviorSubject(testCase.consentValue);

      var setupSpy = spyOn(service as any, 'setupGainsight');
      spyOn((service as any).aptrinsicService, 'shouldTrackData');
      let emittedConsent = undefined;
      spyOn((service as any).dataSharingService, 'showModal');
      service.consent.subscribe((consent) => {
        emittedConsent = consent;
      });

      service.setupDataSharing(gsKey, gsAccount, 'false', undefined);

      expect(setupSpy).toHaveBeenCalledTimes(testCase.gainsightCalls);
      expect((service as any).aptrinsicService.shouldTrackData).toHaveBeenCalledWith(testCase.consentValue);
      expect(emittedConsent).toEqual(testCase.consentValue);
    });
  });

  it('setupDataSharing consent call bound object method', () => {
    window[mockedBoundObject] = {
      setDataSharingConsent(param: string) {
        return param;
      },
    };
    spyOn(window[mockedBoundObject], 'setDataSharingConsent');
    (service as any).dataSharingService.consent = new BehaviorSubject(false);

    service.setupDataSharing(gsKey, gsAccount, 'false', mockedBoundObject);

    expect(window[mockedBoundObject].setDataSharingConsent).toHaveBeenCalledTimes(1);
  });

  it('setupGainsight', () => {
    const testUserDetials: UserDetails = {
      localization: 'en',
      email: 'test@mock.com',
      firstName: 'mockFirstName',
      id: 'mockId',
      lastName: 'mockLastName',
    };
    spyOn((service as any).userInfoStore, 'dispatch');
    spyOn((service as any).identifyService, 'setupAptrinsic');

    mockedStore.setState({
      ...mockedState,
      userInfo: { ...mockedState.userInfo, user: testUserDetials },
    });

    (service as any).setupGainsight(gsKey, gsAccount);

    expect((service as any).identifyService.setupAptrinsic).toHaveBeenCalledWith(testUserDetials, gsAccount, gsKey);
    expect((service as any).userInfoStore.dispatch).toHaveBeenCalledTimes(1);
  });
});
