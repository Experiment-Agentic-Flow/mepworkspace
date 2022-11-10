import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { IconButtonComponent, PrimaryButtonComponent, SpinnerComponent, TextInputComponent, TwineSpreadsheetModule, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { LabEqTradesFacade, SharedLabEqDbDataAccessModule } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { SharedLabEqTradesDataAccessModule } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { LabEqDbTableComponent } from './containers/labeqdb/labeqdb.component';
import { LabEqDbRowComponent } from './components/labeqdbrow/labeqdb-row.component';
import { LabEqDbTablesComponent } from './containers/labeqdbtables/labeqdbtables.component';
import { LabEqTableRowComponent } from './components/labeqtable-row/labeqtable-row.component';
import { LabEqRateTableComponent } from './containers/labeqratetable/labeqratetable.component';
import { TradePieceListSidePanelComponent } from './containers/tradepiecelist-sidepanel/tradepiecelist-sidepanel.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatIconModule,
    UiCommonModule,
    UtilsCommonModule,
    TwineSpreadsheetModule,    
    TranslocoModule,
    DragDropModule,
    SharedLabEqDbDataAccessModule,
    SharedLabEqTradesDataAccessModule,
    TranslocoLocaleModule.init()
  ],
  declarations: [
    TradePieceListSidePanelComponent,
    LabEqDbTableComponent, 
    LabEqDbRowComponent, 
    LabEqDbTablesComponent, 
    LabEqTableRowComponent, 
    LabEqRateTableComponent,
    //LabEqDbsFacade, 
    //LabEqTradesFacade, 
    TextInputComponent, 
    IconButtonComponent, 
    SpinnerComponent, 
    PrimaryButtonComponent]
})
export class SharedLabEqDbFeatureModule {}
