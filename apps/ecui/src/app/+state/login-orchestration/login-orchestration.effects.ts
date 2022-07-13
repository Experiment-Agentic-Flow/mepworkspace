import { Inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import { GetSession, MepAuthenticateActionTypes, MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerActions, CustomerFacade, LicenseActions, MepLicenseConfig } from '@hcworkspace/shared/mep-license-v3/data-access';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import * as LoginOrchestrationActions from '@hcworkspace/shared/login-orchestration/data-access';
import * as MepAuthenticateActions from '@hcworkspace/shared/mep-authenticate/data-access';
import { RequestLoadUserSettings } from '@hcworkspace/shared/user-settings/data-access';
import { loadScales } from '@hcworkspace/shared/scales/data-access';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(private actions$: Actions, private router: Router, private customerFacade: CustomerFacade, private authenticateFacade: MepAuthenticateFacade,
    @Inject(MepLicenseConfig) private env: MepLicenseConfig) { }



  sameCustomerSelection$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActions.sameCustomerSelection),
        tap(() => this.router.navigate(['libraries']))
      ),
    { dispatch: false }
  );

  clearApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
      map(() => ApplicationSettingsActionTypes.clearApplicationSettings())
    )
  );

  checkSessionAcquired$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActionTypes.clearApplicationSettings),
      map(() => new GetSession())
    )
  );

  loadFeatureFlags$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SessionAcquired),
      map(() => LicenseActions.loadInitialFeatureFlags())
    )
  );

  loadSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadInitialFeatureFlagsSuccess),
      map(() => ApplicationSettingsActionTypes.loadApplicationSettings())
    )
  );

  // selectRegion$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(ApplicationSettingsActionTypes.selectRegionForApplicationSettings),
  //       tap(() => this.router.navigate(['region']))
  //     ),
  //   { dispatch: false }
  // );

  // fetchFlagsByRegion$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(
  //         ApplicationSettingsActionTypes.loadApplicationSettingsSuccess,
  //         ApplicationSettingsActionTypes.saveApplicationSettingsSuccess
  //       ),
  //       mergeMap((action) => [
  //         LicenseActions.loadFeatureFlagsByGroup({ region: action.applicationSettings.region }),
  //         ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
  //       ]),

  //       tap(() => this.router.navigate(['libraries']))
  //     ),
  //   { dispatch: false }
  // );
  
  dispatchGainSight$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          ApplicationSettingsActionTypes.loadApplicationSettingsSuccess,
          ApplicationSettingsActionTypes.saveApplicationSettingsSuccess
        ),
        switchMap((action) => [
          LoginOrchestrationActions.sendGainsightInfo(),
        ]),
      )
  );

  setToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActions.MepAuthenticateActionTypes.SetToken),
      mergeMap(() => [CustomerActions.ClearCustomerState(), LicenseActions.clearLicenseState()]),
     // map(() =>  CustomerActions.LoadCustomer())
    
      )
  );
  clearCustomerState$ = createEffect(() =>
  this.actions$.pipe(
    ofType(CustomerActions.ClearCustomerState),
    //map(() => LoginOrchestrationActions.navigateToCustomers())
    map(() =>  CustomerActions.LoadCustomer()),
   // tap(()=>this.router.navigate(['libraries'])),
  )
);


loadLicense$ = createEffect(() =>
this.actions$.pipe(
  ofType(CustomerActions.LoadCustomerSuccess),
 // ofType(CustomerActions.AutoSelectCustomer),
  withLatestFrom(this.customerFacade.customer$),
  map(([_, customer]) => 
  LicenseActions.loadLicense({ customerId: customer[0].id, licenseType: customer[0].licenseType })),
  //tap(() => this.router.navigate(['customers']))
)
);

loadLicenseSuccess$ = createEffect(() => this.actions$.pipe(
  ofType(LicenseActions.loadLicenseSuccess),
  map(() => new GetSession())
));

sessionAcquired$ = createEffect(() => this.actions$.pipe(
  ofType(MepAuthenticateActionTypes.SessionAcquired),
  mergeMap(() => [
    LicenseActions.loadInitialFeatureFlags(),
    new RequestLoadUserSettings(),
  loadScales()]
  ),
 // tap(() => this.router.navigate(['libraries']))
));


navigateToLibraries$ = createEffect(() =>this.actions$.pipe(
  ofType(LicenseActions.loadInitialFeatureFlagsSuccess),
  //map(() => ApplicationSettingsActionTypes.loadApplicationSettings())
  tap(() => this.router.navigate(['libraries']))
)
);

  customerSelection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.newCustomerSelection),
      map((action) => CustomerActions.CustomerSelected({ customer: action.customer }))
    )
  );

//   customerSelected$ = createEffect(() =>
//   this.actions$.pipe(
//     ofType(CustomerActions.LoadCustomerSuccess),
//     withLatestFrom(this.customerFacade.customer$),
//     //tap(()=>this.router.navigate(['libraries'])),
//     map(([_, customer]) => {
//     //  if(customer){
//     //   customer[0].map((customer: { feature: string; }) => (customer.feature = this.env.features[0].coreFeature));
//     //   //customer[0].feature = this.env.features[0].coreFeature;
//     //  }
//       return LicenseActions.loadLicense({ customerId: customer[0].id, licenseType: customer[0].licenseType });
//     })
//   )
//  );

// userHasAcceptedTerms$ = createEffect(() =>
//   this.actions$.pipe(
//     ofType(TermsActions.userHasAcceptedTerms, TermsActions.acceptedTermsSuccess),
//     withLatestFrom(this.customerFacade.customer$),
//     map(([_, customer]) => {
//       return LicenseActions.loadLicense({ customerId: customer.id, licenseType: customer.licenseType });
//     })
//   )
// );


  // getAcceptanceTermsStatus$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(CustomerActions.CustomerSelected),
  //     withLatestFrom(this.customerFacade.customer$),
  //     map(([_, customer]) => TermsActions.getAcceptanceTermsStatus(customer.sku, true))
  //   )
  // );
}
