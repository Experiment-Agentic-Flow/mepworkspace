import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'

import { WjInputModule } from 'wijmo/wijmo.angular2.input';
import { WjChartModule } from 'wijmo/wijmo.angular2.chart';

import { ContextPanelComponent } from './components/ContextPanelComponent'
import { HistoricalAnalysisComponent } from './components/HistoricalAnalysisComponent'
import { ViewOptionsComponent } from './components/ViewOptionsComponent'
import { WbsTypesListComponent } from './components/WbsTypesListComponent'
import { AddItemsComponent } from './components/AddItemsComponent'

import { ContextPanelMessages } from './Messages'

/**
 *  This module defines the components that make up the spreadsheet's context menu.
 */
@NgModule({
    imports: [
        CommonModule,
        WjInputModule,
        WjChartModule
    ],
    declarations: [
        // TODO: What other components belong here?
        ContextPanelComponent,
        HistoricalAnalysisComponent,
        WbsTypesListComponent,
        AddItemsComponent,
        ViewOptionsComponent
    ],
    exports: [
        ContextPanelComponent,
        HistoricalAnalysisComponent,
        WbsTypesListComponent,
        AddItemsComponent,
        ViewOptionsComponent
    ],
    bootstrap: [
    ]
})
export class ContextPanelModule {}

export {
    ContextPanelComponent,
    ContextPanelMessages,
    HistoricalAnalysisComponent,
    WbsTypesListComponent,
    AddItemsComponent,
    ViewOptionsComponent
}
