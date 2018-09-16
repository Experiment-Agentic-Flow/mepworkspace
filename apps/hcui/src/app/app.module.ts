import { LicenseModule, licenseRoutes } from '@hcworkspace/license';
import { LoginComponent } from '@hcworkspace/authenticate';
import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { DevExtremeModule } from 'devextreme-angular';
import { AppComponent } from './app.component';
import { NxModule } from '@nrwl/nx';
import { RouterModule, Routes } from '@angular/router';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthenticateModule } from '@hcworkspace/authenticate';
import { ParentnavComponent } from './parentnav/parentnav.component';
import { AuthguardService } from '@hcworkspace/authenticate';
import { PresentationModule, presentationRoutes } from '@hcworkspace/presentation';
import { StoreModule, ActionReducerMap, ActionReducer, MetaReducer  } from '@ngrx/store';
import { localStorageSync } from 'ngrx-store-localstorage';
import { reducers, AppState } from '@hcworkspace/authenticate';
import { environment } from '../environments/environment';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { FormsModule } from '@angular/forms';
import { EstimatesModule, estimatesRoutes } from '@hcworkspace/estimates';
import { AccountModule, accountRoutes } from '@hcworkspace/account';
 
// Ngrx Store Resets after browser refresh, How to make the application preserve the state?
// https://stackoverflow.com/questions/45587050/ngrx-store-resets-after-browser-refresh-how-to-make-the-application-preserve-t
// https://stackoverflow.com/questions/47581804/angular-ngrx-store-localstorage-dont-stored-data-after-reload
// a middleware which should achieve what we are wanting:
// https://github.com/btroncone/ngrx-store-localstorage
// usage npm install ngrx-store-localstorage --save
export function localStorageSyncReducer(reducer: ActionReducer<any>): ActionReducer<any> {
  return localStorageSync(
     {keys: ['auth'],
      rehydrate: true})(reducer);
}
const metaReducers: Array<MetaReducer<any, any>> = [localStorageSyncReducer];
 
 
const appRoutes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent},
  { path: 'login/:code', component: LoginComponent},
  { path: 'estimates', children: estimatesRoutes, canActivate: [AuthguardService]}, 
  { path: 'account', children: accountRoutes, canActivate: [AuthguardService]}, 
  { path: 'presentation', children: presentationRoutes, canActivate: [AuthguardService]}, 
  { path: 'licensing', children: licenseRoutes, canActivate: [AuthguardService]}
];

 
@NgModule({
  declarations: [AppComponent, ParentnavComponent],
  imports: [
    FormsModule,
    BrowserModule,
    HttpClientModule,
    DevExtremeModule,
    NxModule.forRoot(),
    //RouterModule.forRoot(appRoutes, { initialNavigation: 'enabled', enableTracing: true }, ),
    RouterModule.forRoot(appRoutes),
    AuthenticateModule.forRoot(environment),
    EstimatesModule,
    AccountModule,
    LicenseModule.forRoot(environment),
    PresentationModule,
    StoreModule.forRoot (reducers,
      {metaReducers}
    ),
      StoreRouterConnectingModule,
    !environment.production ? StoreDevtoolsModule.instrument() : []
  ], exports: [
    RouterModule
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
