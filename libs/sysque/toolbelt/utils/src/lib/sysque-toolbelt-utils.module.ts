import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SysqueToolbeltDataAccessModule } from '../../../data-access/src/lib/sysque-toolbelt-data-access.module';
import { HTTP_INTERCEPTORS, HttpClient, HttpClientModule } from '@angular/common/http';
import { DataInitializerService } from './sysque-backend/data-initializer.service';
import { BuildingDataApiService } from './sysque-apis/building-data-api.service';
import { BaseApiService } from './sysque-apis/base-api.service';

@NgModule({
  imports: [CommonModule, SysqueToolbeltDataAccessModule],
})
export class SysqueToolbeltUtilsModule {}
