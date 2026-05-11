import type { DocEntry } from '../doc-entry.model';
import { DOC_ENTRIES as FABUI_MODAL_DOC_ENTRIES, FabuiModalDemoComponent } from './fabui-modal-demo/fabui-modal-demo.component';
import { DOC_ENTRIES as FABUI_PANEL_DOC_ENTRIES, FabuiPanelDemoComponent } from './fabui-panel-demo/fabui-panel-demo.component';
import { DOC_ENTRIES as FABUI_TOOLBAR_DOC_ENTRIES, FabuiToolbarDemoComponent } from './fabui-toolbar-demo/fabui-toolbar-demo.component';
import {
	DOC_ENTRIES as MODUS_WC_CHECKBOX_DOC_ENTRIES,
	FabuiModusWcCheckboxDemoComponent,
} from './fabui-modus-wc-checkbox-demo/fabui-modus-wc-checkbox-demo.component';
import { DOC_ENTRIES as MODUS_WC_DATE_DOC_ENTRIES, FabuiModusWcDateDemoComponent } from './fabui-modus-wc-date-demo/fabui-modus-wc-date-demo.component';
import { DOC_ENTRIES as MODUS_WC_NUMBER_DOC_ENTRIES, FabuiModusWcNumberDemoComponent } from './fabui-modus-wc-number-demo/fabui-modus-wc-number-demo.component';
import { DOC_ENTRIES as MODUS_WC_RADIO_DOC_ENTRIES, FabuiModusWcRadioDemoComponent } from './fabui-modus-wc-radio-demo/fabui-modus-wc-radio-demo.component';
import { DOC_ENTRIES as MODUS_WC_SELECT_DOC_ENTRIES, FabuiModusWcSelectDemoComponent } from './fabui-modus-wc-select-demo/fabui-modus-wc-select-demo.component';
import { DOC_ENTRIES as MODUS_WC_SLIDER_DOC_ENTRIES, FabuiModusWcSliderDemoComponent } from './fabui-modus-wc-slider-demo/fabui-modus-wc-slider-demo.component';
import { DOC_ENTRIES as MODUS_WC_SWITCH_DOC_ENTRIES, FabuiModusWcSwitchDemoComponent } from './fabui-modus-wc-switch-demo/fabui-modus-wc-switch-demo.component';
import { DOC_ENTRIES as MODUS_WC_TEXT_DOC_ENTRIES, FabuiModusWcTextDemoComponent } from './fabui-modus-wc-text-demo/fabui-modus-wc-text-demo.component';
import { DOC_ENTRIES as MODUS_WC_TEXTAREA_DOC_ENTRIES, FabuiModusWcTextareaDemoComponent } from './fabui-modus-wc-textarea-demo/fabui-modus-wc-textarea-demo.component';
import { DOC_ENTRIES as MODUS_WC_TIME_DOC_ENTRIES, FabuiModusWcTimeDemoComponent } from './fabui-modus-wc-time-demo/fabui-modus-wc-time-demo.component';
import { DOC_ENTRIES as MODUS_WC_MODAL_DOC_ENTRIES, FabuiModusWcModalDemoComponent } from './fabui-modus-wc-modal-demo/fabui-modus-wc-modal-demo.component';

export const DEMO_COMPONENTS = [
	FabuiModalDemoComponent,
	FabuiPanelDemoComponent,
	FabuiToolbarDemoComponent,
	FabuiModusWcCheckboxDemoComponent,
	FabuiModusWcDateDemoComponent,
	FabuiModusWcNumberDemoComponent,
	FabuiModusWcRadioDemoComponent,
	FabuiModusWcSelectDemoComponent,
	FabuiModusWcSliderDemoComponent,
	FabuiModusWcSwitchDemoComponent,
	FabuiModusWcTextDemoComponent,
	FabuiModusWcTextareaDemoComponent,
	FabuiModusWcTimeDemoComponent,
	FabuiModusWcModalDemoComponent,
];

export const DEMO_DOC_ENTRIES: DocEntry[] = [
	...FABUI_MODAL_DOC_ENTRIES,
	...FABUI_PANEL_DOC_ENTRIES,
	...FABUI_TOOLBAR_DOC_ENTRIES,
	...MODUS_WC_CHECKBOX_DOC_ENTRIES,
	...MODUS_WC_DATE_DOC_ENTRIES,
	...MODUS_WC_NUMBER_DOC_ENTRIES,
	...MODUS_WC_RADIO_DOC_ENTRIES,
	...MODUS_WC_SELECT_DOC_ENTRIES,
	...MODUS_WC_SLIDER_DOC_ENTRIES,
	...MODUS_WC_SWITCH_DOC_ENTRIES,
	...MODUS_WC_TEXT_DOC_ENTRIES,
	...MODUS_WC_TEXTAREA_DOC_ENTRIES,
	...MODUS_WC_TIME_DOC_ENTRIES,
	...MODUS_WC_MODAL_DOC_ENTRIES,
];
