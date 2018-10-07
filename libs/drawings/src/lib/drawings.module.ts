import { NgModule, ModuleWithProviders } from '@angular/core'
import { CommonModule } from '@angular/common';
import { DrawingComponent } from './containers/drawing/drawing.component';
import { AuthguardService } from '@hcworkspace/authenticate';
import { RouterModule, Route } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { AngularFontAwesomeModule } from 'angular-font-awesome';
import { DevExtremeModule } from 'devextreme-angular';
import { ToastModule } from '@hcworkspace/toast';
import { UploadComponent } from './components/upload/upload.component';



export const drawingRoutes: Route[] = [
  {path: '', component: DrawingComponent, canActivate: [AuthguardService]},  
];


@NgModule({
  imports: [
    FormsModule,
    CommonModule,
    RouterModule,
    HttpClientModule,
    AngularFontAwesomeModule,
    DevExtremeModule,
    ToastModule
  ],
  //providers:   
  declarations: [DrawingComponent, UploadComponent]
})

export class DrawingsModule {}
