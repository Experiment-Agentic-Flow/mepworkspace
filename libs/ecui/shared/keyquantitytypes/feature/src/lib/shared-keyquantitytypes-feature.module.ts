import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { KeyQuantityTypeTableComponent } from './containers/keyquantitytype/keyquantitytype-table.component';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    UiCommonModule,
    UtilsCommonModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
  ],
  declarations: [KeyQuantityTypeTableComponent],
})
export class SharedKeyQuantityTypesFeatureModule {}
