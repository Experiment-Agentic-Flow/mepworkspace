import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';

import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { MockDataInterceptService } from './services/mock-data-interceptor.service';
import { HttpClientInMemoryWebApiModule } from 'angular-in-memory-web-api';
import { MockDataService } from './services/mock-data.service';

import * as fromDistributorManagement from './+state/distributor-management.reducer';
import { DistributorManagementEffects } from './+state/distributor-management.effects';
import { DistributorManagementFacade } from './+state/distributor-management.facade';
import { DistributorManagementConfig } from './config/distributor-management.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromDistributorManagement.DISTRIBUTOR_MANAGEMENT_FEATURE_KEY,
      fromDistributorManagement.distributorManagementReducer
    ),
    EffectsModule.forFeature([DistributorManagementEffects]),
    HttpClientInMemoryWebApiModule.forFeature(MockDataService, {
      passThruUnknownUrl: true,
      delay: 0,
      delete404: true,
    }),
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: MockDataInterceptService,
      multi: true,
    },
    DistributorManagementFacade,
  ],
})
export class SharedContentDistributorManagementDataAccessModule {
  static forRoot(
    config: DistributorManagementConfig
  ): ModuleWithProviders<SharedContentDistributorManagementDataAccessModule> {
    return {
      ngModule: SharedContentDistributorManagementDataAccessModule,
      providers: [{ provide: DistributorManagementConfig, useValue: config }],
    };
  }
}
