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
import { LabEqRateTableComponent } from './containers/labeqratetable/labeqratetable.component';
import { TradePieceListSidePanelComponent } from './containers/tradepiecelist-sidepanel/tradepiecelist-sidepanel.component';
import { LabEqUserRateColumnRowComponent } from './components/user-rate-column-row/user-rate-column-row.component';
import { LabEqBaseRateColumnRowComponent } from './components/base-rate-column-row/base-rate-column-row.component';
import { LabEqDbTableComponent } from './components/labeq-db-table/labeq-db-table.component';
import { LabEqDatabasesContainer } from './containers/db-container/labeqdb.container';
import { LabEqDatabaseTablesContainer } from './containers/db-tables-container/db-tables-container';
import { LabEqCrewContainerComponent } from "./containers/crewfleet-container/labeq-crew-container.component";
import { LabEqFleetContainerComponent } from "./containers/crewfleet-container/labeq-fleet-container.component";
import { ChooseCrewComponent } from './components/choose-crew/choose-crew.component';
import { LabEqCrewFleetComponent } from"./components/labeq-crewfleet/labeq-crewfleet.component";
import { LabEqRateTableInfoComponent } from './containers/labeqratetable/labeq-rate-table-info/labeq-rate-table-info-component';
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
    TranslocoLocaleModule.forRoot()
  ],
  declarations: [
    
    TradePieceListSidePanelComponent,
    LabEqUserRateColumnRowComponent,
    LabEqBaseRateColumnRowComponent,
    LabEqRateTableComponent,
    LabEqDbTableComponent,
    LabEqDatabasesContainer,
    LabEqDatabaseTablesContainer,
    LabEqCrewContainerComponent,
    LabEqFleetContainerComponent,
    LabEqCrewFleetComponent,
    ChooseCrewComponent,
    LabEqRateTableInfoComponent
  ],
  exports: [
    ChooseCrewComponent
  ]
})
export class SharedLabEqDbFeatureModule {}