import { MockService } from 'ng-mocks';
import { TestBed } from '@angular/core/testing';
import { Observable, of } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { ApplicationSettings, EUSettings } from '@hcworkspace/shared/application-settings/model';
import {
  ApplicationSettingsFacade,
  ApplicationSettingsService,
  RegionalSettingsService,
  StateService,
} from '@hcworkspace/shared/application-settings/data-access';
import { HcuiApplicationSettingsEffects } from './application-settings.effects';
import * as ApplicationSettingsActions from './application-settings.actions';

describe('ApplicationSettingsEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const initialState = <any>{
      customer: <any>{
        customer: <Customer>{
          accountId: '1234',
          accountName: 'customerName',
        },
      },
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        HcuiApplicationSettingsEffects,
        { provide: ApplicationSettingsFacade, useFactory: () => MockService(ApplicationSettingsFacade) },
        { provide: RegionalSettingsService, useFactory: () => MockService(RegionalSettingsService) },
        { provide: ApplicationSettingsService, useFactory: () => MockService(ApplicationSettingsService) },
        { provide: StateService, useFactory: () => MockService(StateService) },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: LogsFacade, useFactory: () => MockService(LogsFacade) },
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject<HcuiApplicationSettingsEffects>(HcuiApplicationSettingsEffects);
    expect(subject).toBeTruthy();
  });

  describe('updateWbsForest$', () => {
    it('should return SaveCompanyWbsForestSuccess action', () => {
      const euSettings: EUSettings = {
        luckinsIdentifier: '1222222222222',
      };
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        industry: 'Mechanical',
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: false,
      };

      actions$ = of(ApplicationSettingsActions.saveApplicationWbsForest({ applicationSettings: settings }));

      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const serviceSpy = spyOn(applicationSettingsService, 'saveApplicationSettings').and.returnValue(of(settings));
      const subject = TestBed.inject<HcuiApplicationSettingsEffects>(HcuiApplicationSettingsEffects);

      const resultActions = [];
      subject.updateWbsForest$.subscribe((res) => {
        resultActions.push(res);
        expect(res).toEqual(
          ApplicationSettingsActions.saveApplicationWbsForestSuccess({ applicationSettings: settings })
        );
      });

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should catchError when an error happens', () => {
      const euSettings: EUSettings = {
        luckinsIdentifier: '1222222222222',
      };
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        industry: 'Mechanical',
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: false,
      };

      actions$ = hot('a', {
        a: ApplicationSettingsActions.saveApplicationWbsForest({ applicationSettings: settings }),
      });

      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const error = 'error!';
      spyOn(applicationSettingsService, 'saveApplicationSettings').and.returnValue(cold('#', {}, error));
      const subject = TestBed.inject<HcuiApplicationSettingsEffects>(HcuiApplicationSettingsEffects);

      expect(subject.updateWbsForest$).toBeObservable(
        hot('a', { a: ApplicationSettingsActions.saveApplicationWbsForestFailure({ error: error }) })
      );
    });
  });
});
