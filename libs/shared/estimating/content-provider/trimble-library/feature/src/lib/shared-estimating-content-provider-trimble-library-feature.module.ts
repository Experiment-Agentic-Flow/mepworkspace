import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { TrimbleLibraryApi } from '../../../api/src';
import { TrimbleLibraryApiService } from './api-services/trimble-library-api.service';

@NgModule({
  imports: [CommonModule],
  providers: [{ provide: TrimbleLibraryApi, useExisting: TrimbleLibraryApiService }],
})
export class SharedEstimatingContentProviderTrimbleLibraryFeatureModule {}
