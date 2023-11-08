import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {DataInitializerService} from './data-initializer.service';
import { SysqueToolbeltDataAccessModule } from '../../../data-access/src/lib/sysque-toolbelt-data-access.module';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';

@NgModule({
  imports: [CommonModule, SysqueToolbeltDataAccessModule,HttpClientModule],
  providers: [
    DataInitializerService,
  ],
})
export class SysqueToolbeltUtilsModule {}
