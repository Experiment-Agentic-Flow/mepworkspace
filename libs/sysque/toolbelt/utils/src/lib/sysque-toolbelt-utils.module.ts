import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {DataInitializerService} from './data-initializer.service';
//import { SysqueToolbeltDataAccessModule } from 'libs/sysque/toolbelt/data-access/src/lib/sysque-toolbelt-data-access.module';
import { SysqueToolbeltDataAccessModule } from '../../../data-access/src/lib/sysque-toolbelt-data-access.module';
@NgModule({
  imports: [CommonModule, SysqueToolbeltDataAccessModule],
  providers: [DataInitializerService],
})
export class SysqueToolbeltUtilsModule {}
