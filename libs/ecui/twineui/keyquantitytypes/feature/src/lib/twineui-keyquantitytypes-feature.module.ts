import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { KeyQuantityTypeTableComponent } from './containers/keyquantitytype/keyquantitytype-table.component';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';


@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatIconModule,
    UiCommonModule,
    UtilsCommonModule,
    TranslocoModule,
    TranslocoLocaleModule.init()
  ],
  declarations: [ KeyQuantityTypeTableComponent]
})
export class TwineuiKeyQuantityTypesFeatureModule {}
