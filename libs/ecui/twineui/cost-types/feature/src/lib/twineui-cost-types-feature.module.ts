import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CostTypeRowComponent } from './components/cost-type-row/cost-type-row.component';
import { CostTypeTableComponent } from './containers/cost-type/cost-type.component';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { DragDropModule } from '@angular/cdk/drag-drop';


@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatIconModule,
    UiCommonModule,
    UtilsCommonModule,
    TranslocoModule,
    DragDropModule,
    TranslocoLocaleModule.init()
  ],
  declarations: [CostTypeRowComponent, CostTypeTableComponent]
})
export class TwineuiCostTypesFeatureModule {}
