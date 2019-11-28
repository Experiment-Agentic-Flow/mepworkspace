import { BrowserModule } from '@angular/platform-browser';
import { NgModule, Injector, DoBootstrap } from '@angular/core';
import { createCustomElement } from '@angular/elements';

import {
  SymbolPointsModule,
  SymbolPointsComponent,
} from "@hcworkspace/symbol-points";

@NgModule({
  entryComponents: [
    SymbolPointsComponent,
  ],
  imports: [
    BrowserModule,
    SymbolPointsModule,
  ],
})
export class AppModule implements DoBootstrap {
	constructor(private injector: Injector) {}

	ngDoBootstrap() {
		const symbolPointEditorElement = createCustomElement(SymbolPointsComponent, {
			injector: this.injector,
		});
		customElements.define('symbol-point-editor', symbolPointEditorElement);
	}
}
