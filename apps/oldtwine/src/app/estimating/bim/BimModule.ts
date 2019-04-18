import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from "@angular/core"
import { BimViewerComponent } from "./BimViewerComponent"

@NgModule({
    declarations: [
        BimViewerComponent
    ],
    exports: [
        BimViewerComponent
    ],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class BimModule {
}