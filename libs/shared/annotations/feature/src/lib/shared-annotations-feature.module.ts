import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CanvasModule } from '@hcworkspace/canvas';
import { DrawingsCanvasBaseComponent } from './containers/drawings-canvas-base/drawings-canvas-base.component';
import { CanvasToolbarComponent } from './components/canvas-toolbar/canvas-toolbar.component';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/drawings/feature';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgSelectModule, 
    CanvasModule,
    SharedDrawingsFeatureModule
  ],
  declarations: [
    DrawingsCanvasBaseComponent,
    CanvasToolbarComponent,
    SharedDrawingsFeatureModule
  ],
  exports: [DrawingsCanvasBaseComponent, CanvasToolbarComponent]
})
export class SharedAnnotationsFeatureModule { }
