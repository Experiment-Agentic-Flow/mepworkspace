import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { TrimbleLibrarySearchConfigFactoryApi } from '../../../api/src';
import { TrimbleLibrarySearchConfigFactoryApiService } from './api-services/trimble-library-search-config-factory.service';

@NgModule({
  imports: [CommonModule],
  providers: [{ provide: TrimbleLibrarySearchConfigFactoryApi, useExisting: TrimbleLibrarySearchConfigFactoryApiService }]
})
export class SharedEstimatingContentProviderTrimbleLibraryFeatureModule {}
