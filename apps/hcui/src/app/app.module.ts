import { LoginComponent } from '@hcworkspace/authenticate';
import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { DevExtremeModule } from 'devextreme-angular';
import { AppComponent } from './app.component';
import { NxModule } from '@nrwl/nx';
import { RouterModule, Routes } from '@angular/router';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthenticateModule } from '@hcworkspace/authenticate';
import { ByeworldComponent } from './byeworld/byeworld.component';
import { ParentnavComponent } from './parentnav/parentnav.component';
import { AuthgardService } from '@hcworkspace/authenticate';
//import { EstimateModule, estimateRoutes } from '@hcworkspace/estimate';
import { PresentationModule, presentationRoutes } from '@hcworkspace/presentation';
import { StoreModule, ActionReducerMap, ActionReducer, MetaReducer  } from '@ngrx/store';
import { localStorageSync } from 'ngrx-store-localstorage';
import { reducers, AppState } from '@hcworkspace/authenticate';
import { environment } from '../environments/environment';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { FormsModule } from '@angular/forms';
import { EstimatesModule, estimatesRoutes } from '@hcworkspace/estimates';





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
  // {
  //   path: 'byeworld',
  //   component: ByeworldComponent, 
  // },
   { path: 'estimates', children: estimatesRoutes, canActivate: [AuthgardService]}, 
   { path: 'presentation', children: presentationRoutes, canActivate: [AuthgardService]}, 
  //  {
  //     path: 'presentation',
  //     loadChildren: '@hcworkspace/presentation#PresentationModule',
  //     canActivate: [AuthgardService]
  //   } 
  //{ path: 'estimate', component: EstimatenavComponent,  canActivate: [AuthgardService]},
    // { path: 'job', children: estimateRoutes,  canActivate: [AuthgardService]}    
  // {
  //   path: 'estimate',
  //   loadChildren: '@hcworkspace/estimate#EstimateModule',
  //   canActivate: [AuthgardService]
  // },
];
@NgModule({
  declarations: [AppComponent, ByeworldComponent, ParentnavComponent],
  imports: [
    FormsModule,
    //ReactiveFormsModule,
    BrowserModule,
    HttpClientModule,
    DevExtremeModule,
    NxModule.forRoot(),
    //RouterModule.forRoot(appRoutes, { initialNavigation: 'enabled', enableTracing: true }, ),
    RouterModule.forRoot(appRoutes, { initialNavigation: 'enabled' , enableTracing: true }, ),
    //RouterModule.forRoot(appRoutes),
    AuthenticateModule,
    //EstimateModule,
    EstimatesModule,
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
