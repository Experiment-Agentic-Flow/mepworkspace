import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { BrowserModule } from '@angular/platform-browser'
import { FormsModule } from '@angular/forms'

import { WjInputModule } from 'wijmo/wijmo.angular2.input'
import { WjChartModule } from 'wijmo/wijmo.angular2.chart'

import { ContextPanelModule, ContextPanelComponent } from './ContextPanelModule'

import { WindowProvider } from '../../../common/utilities/WindowProvider'
import { MessageService } from '../../../common/messaging/MessageService'

@NgModule({
    imports: [
        BrowserModule,
        CommonModule,
        FormsModule,
        WjChartModule,
        WjInputModule,
        ContextPanelModule
    ],
    declarations: [
    ],
    bootstrap: [
        ContextPanelComponent
    ],
})
export class ContextPanelHostModule {

    constructor(windowProvider: WindowProvider, messageService: MessageService) {
        windowProvider.onBeforeUnloaded(() => {
            messageService.destroy();
            return null;
        });
    }
}

// Bootstrap!!!
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
platformBrowserDynamic().bootstrapModule(ContextPanelHostModule);
