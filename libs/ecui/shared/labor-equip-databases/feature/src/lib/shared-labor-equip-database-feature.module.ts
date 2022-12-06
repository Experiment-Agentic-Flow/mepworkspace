import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TwineSpreadsheetModule } from '@hcworkspace/ecui/ui-common';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { SharedLabEqDbDataAccessModule } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
//import { SharedLabEqTradesDataAccessModule } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { LabEqDbRowComponent } from './components/labeqdbrow/labeqdb-row.component';
import { LabEqDbTablesComponent } from './containers/labeqdbtables/labeqdbtables.component';
import { LabEqTableRowComponent } from './components/labeqtable-row/labeqtable-row.component';
import { LabEqRateTableComponent } from './containers/labeqratetable/labeqratetable.component';
import { TradePieceListSidePanelComponent } from './containers/tradepiecelist-sidepanel/tradepiecelist-sidepanel.component';
import { LabEqDbTableComponent } from './components/labeqdb/labeqdb.component';
import { LabEqDatabasesContainer } from './containers/db-container/labeqdb.container';
import { LabEqDatabaseTablesContainer } from './containers/db-tables-container/db-tables-container';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    UiCommonModule,
    UtilsCommonModule,
    TwineSpreadsheetModule,    
    TranslocoModule,
    DragDropModule,
    SharedLabEqDbDataAccessModule,
   // SharedLabEqTradesDataAccessModule,
    TranslocoLocaleModule.init()
  ],
  declarations: [
    TradePieceListSidePanelComponent,
    LabEqDbTableComponent,
    LabEqDbRowComponent, 
    LabEqDbTablesComponent, 
    LabEqTableRowComponent, 
    LabEqRateTableComponent,
    LabEqDatabasesContainer,
    LabEqDatabaseTablesContainer]
})
export class SharedLabEqDbFeatureModule {}
