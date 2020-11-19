import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CreateCustomItemComponent } from './components/create-custom-item/create-custom-item.component';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { TranslocoModule } from '@ngneat/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
  imports: [CommonModule, UiCommonModule, TranslocoModule, NgSelectModule, ReactiveFormsModule],
  declarations: [CreateCustomItemComponent],
  exports: [CreateCustomItemComponent]
})
export class HcuiSharedUiModule {}
