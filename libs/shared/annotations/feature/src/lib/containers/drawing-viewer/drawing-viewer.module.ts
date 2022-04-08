import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { Route, RouterModule } from "@angular/router";
import { SharedAnnotationsFeatureModule } from "../../shared-annotations-feature.module";
import { DrawingViewerComponent } from "./drawing-viewer.component";
export const drawingRoutes: Route[] = [{ path: '', component: DrawingViewerComponent}];

@NgModule({
  imports: [
    CommonModule,
    SharedAnnotationsFeatureModule,
    RouterModule.forChild(drawingRoutes),
  ],
})
export class DrawingViewerModule {
 
}
