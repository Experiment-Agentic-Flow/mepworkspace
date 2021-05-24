import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';
import { ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule } from '@ngneat/transloco';

@NgModule({
  imports: [CommonModule, ReactiveFormsModule, HcuiSharedUiModule, NgSelectModule, TranslocoModule],
  declarations: [],
  exports: [],
})
export class HcuiContractsUiModule { }
