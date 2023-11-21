import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SysqueToolbeltDataAccessModule } from '../../../data-access/src/lib/sysque-toolbelt-data-access.module';


@NgModule({
  imports: [CommonModule, SysqueToolbeltDataAccessModule],
})
export class SysqueToolbeltUtilsModule {}
