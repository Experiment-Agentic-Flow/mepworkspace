import { Injectable } from '@angular/core';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';

import { ApplicationSettings, CompanyDetails } from '@hcworkspace/shared/application-settings/model';

import { ApplicationSettingsService } from '../../services/application-settings.service';
import { RegionalSettingsService } from '../../services/regional-settings.service';
import * as ApplicationActions from './application-settings.actions';
import * as ApplicationSettingsActions from './application-settings.actions';
import { ApplicationSettingsFacade } from './application-settings.facade';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Injectable()
export class ApplicationSettingsEffects {
  loadApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActions.loadApplicationSettings),
      switchMap(() =>
        this.applicationSettingsService.getApplicationSettings().pipe(
          map((settings) => {
            if (settings.region) {
              return ApplicationActions.loadApplicationSettingsSuccess({ applicationSettings: settings });
            } else {
              return ApplicationActions.selectRegionForApplicationSettings({ applicationSettings: settings });
            }
          }),
          catchError((error) => {
            return of(ApplicationActions.loadApplicationSettingsFailure({ error }));
          })
        )
      )
    )
  );

  saveApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActions.saveApplicationSettings),
      switchMap((action) => {
        return this.applicationSettingsService.saveApplicationSettings(action.applicationSettings).pipe(
          map((applicationSettings: ApplicationSettings) => {
            if (action.applicationSettings.isEditMode) {
              this.toastService.success(this.translocoService.translate('region.industriesResetSuccessfully'));
            }
            return ApplicationActions.saveApplicationSettingsSuccess({ applicationSettings });
          }),
          catchError((error) => {
            if (action.applicationSettings.isEditMode) {
              this.toastService.error(this.translocoService.translate('region.industryResetError'));
            }
            return of(ApplicationActions.applicationSettingsFailure({ error }));
          })
        );
      })
    )
  );

  buildApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActions.buildApplicationSettings),
      withLatestFrom(this.applicationSettingsFacade.regionSettings$),
      switchMap(([action, regionSettings]) => {
        return this.regionalSettingsService.buildSettings(action.applicationSettings.region, regionSettings).pipe(
          map((settings) => {
            const applicationSettings = { ...action.applicationSettings };
            applicationSettings.regionSettings = settings;
            return ApplicationActions.saveApplicationSettings({ applicationSettings });
          }),
          catchError((error) => {
            this.mepToastService.error('Something went wrong. Prease try again later.');
            return of(ApplicationActions.applicationSettingsFailure({ error }));
          })
        );
      })
    )
  );

  loadCompanyDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActions.loadCompanyDetails),
      switchMap((action) =>
        this.applicationSettingsService.getCompanyDetails(action.customerId).pipe(
          map((companyDetails) => {
            companyDetails = companyDetails ?? ({} as CompanyDetails);
            return ApplicationActions.loadCompanyDetailsSuccess({ companyDetails });
          }),
          catchError((error) => {
            this.mepToastService.error(this.translocoService.translate('failedLoadCompanyDetails'));
            return of(ApplicationActions.loadCompanyDetailsFailure({ error }));
          })
        )
      )
    )
  );

  saveCompanyDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActions.saveCompanyDetails),
      switchMap((action) => {
        return this.applicationSettingsService.saveCompanyDetails(action.companyDetails).pipe(
          map((companyDetails) => {
            // Preserve fileContent, mimeType, and fileName from the request if they exist
            if (action.companyDetails.companyLogoDetails) {
              const { fileContent, mimeType, fileName } = action.companyDetails.companyLogoDetails;
              companyDetails.companyLogoDetails.fileContent = fileContent;
              companyDetails.companyLogoDetails.mimeType = mimeType;
              companyDetails.companyLogoDetails.fileName = fileName;
            }               
            return ApplicationActions.saveCompanyDetailsSuccess({ companyDetails });
          }),
          catchError((error) => {
            this.mepToastService.error(this.translocoService.translate('failedSaveCompanyDetails'));
            return of(ApplicationActions.saveCompanyDetailsFailure({ error }));
          })
        );
      })
    )
  );

  constructor(
    protected actions$: Actions,
    protected applicationSettingsService: ApplicationSettingsService,
    protected toastService: ToastService,
    protected mepToastService: MepToastService,
    protected translocoService: TranslocoService,
    protected applicationSettingsFacade: ApplicationSettingsFacade,
    protected regionalSettingsService: RegionalSettingsService
  ) {}
}
