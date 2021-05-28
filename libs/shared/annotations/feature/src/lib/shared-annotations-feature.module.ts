import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@ngneat/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { DxPopupModule, DxScrollViewModule, DxContextMenuModule  } from 'devextreme-angular';
import { DrawingTabComponent } from './components/drawing-tab/drawing-tab.component';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/drawings/feature';
import { DrawingsCanvasBaseComponent } from './containers/drawings-canvas-base/drawings-canvas-base.component';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
  imports: [ CommonModule,
             FormsModule,
             ReactiveFormsModule,
             TranslocoModule, 
             SharedDrawingsFeatureModule, 
             NgSelectModule, 
             DxPopupModule,
             DxScrollViewModule,
             DxContextMenuModule,
             NgbTooltipModule
  ],
  declarations: [ DrawingsCanvasBaseComponent,DrawingTabComponent ],
  exports: [ DrawingsCanvasBaseComponent,DrawingTabComponent ]
})
export class SharedAnnotationsFeatureModule {}
