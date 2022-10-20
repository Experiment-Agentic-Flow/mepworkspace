import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { IconButtonComponent, PrimaryButtonComponent, SpinnerComponent, TextInputComponent, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { LabEqDbsFacade, SharedLabEqDbDataAccessModule } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { LabEqTradesFacade, SharedLabEqTradesDataAccessModule } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { LabEqDbTableComponent } from './containers/labeqdb/labeqdb.component';
import { LabEqDbRowComponent } from './components/labeqdbrow/labeqdb-row.component';
import { LabEqDbTablesComponent } from './containers/labeqdbtables/labeqdbtables.component';
import { LabEqTableRowComponent } from './components/labeqtable-row/labeqtable-row.component';
import { LabEqRateTableComponent } from './containers/labeqratetable/labeqratetable.component';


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
    SharedLabEqDbDataAccessModule,
    SharedLabEqTradesDataAccessModule,
    TranslocoLocaleModule.init()
  ],
  declarations: [LabEqDbTableComponent, LabEqDbRowComponent, LabEqDbTablesComponent, LabEqTableRowComponent, 
    LabEqDbsFacade, LabEqTradesFacade, 
    LabEqRateTableComponent,
    TextInputComponent, IconButtonComponent, SpinnerComponent, PrimaryButtonComponent]
})
export class SharedLabEqDbFeatureModule {}
