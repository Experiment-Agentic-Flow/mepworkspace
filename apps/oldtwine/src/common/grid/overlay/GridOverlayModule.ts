import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common'

import { GridOverlayManager } from '../../../common/grid/overlay/GridOverlayManager';
import { GridOverlayElement, GridOverlayComponentElement, GridOverlayTemplateElement } from '../../../common/grid/overlay/GridOverlayElement';
import { GridUserSelectionRendererComponent } from '../../../common/grid/overlay/children/GridUserSelectionRendererComponent';
import { OverlayColumnHeaderDropShadowComponent } from '../../../common/grid/overlay/children/OverlayColumnHeaderDropShadowComponent';
import { OverlayRowHeaderDropShadowComponent } from '../../../common/grid/overlay/children/OverlayRowHeaderDropShadowComponent';
import { OverlayFrozenColumnDropShadowComponent } from '../../../common/grid/overlay/children/OverlayFrozenColumnDropShadowComponent';
import { OverlayFrozenRowDropShadowComponent } from '../../../common/grid/overlay/children/OverlayFrozenRowDropShadowComponent';

@NgModule({
    imports: [
        CommonModule
    ],
    declarations: [
        GridOverlayElement,
        GridOverlayComponentElement,
        GridOverlayTemplateElement,
        GridUserSelectionRendererComponent,
        OverlayColumnHeaderDropShadowComponent,
        OverlayRowHeaderDropShadowComponent,
        OverlayFrozenColumnDropShadowComponent,
        OverlayFrozenRowDropShadowComponent
    ],
    exports: [
        GridOverlayElement,
        GridOverlayComponentElement,
        GridOverlayTemplateElement,
        GridUserSelectionRendererComponent,
        OverlayColumnHeaderDropShadowComponent,
        OverlayRowHeaderDropShadowComponent
    ],
    entryComponents: [
        GridOverlayElement,
        GridOverlayComponentElement,
        GridOverlayTemplateElement
    ]
})
export class GridOverlayModule {
}
