import { NgModule, ModuleWithProviders, Injector } from '@angular/core'
import { CommonModule } from '@angular/common';
import { DrawingComponent } from './containers/drawing/drawing.component';
import { AuthguardService } from '@hcworkspace/authenticate';
import { RouterModule, Route } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { AngularFontAwesomeModule } from 'angular-font-awesome';
import { DevExtremeModule } from 'devextreme-angular';
import { ToastModule } from '@hcworkspace/toast';
import { FileUploadComponent } from './components/file-upload/file-upload.component';
import { DrawingsConfig } from './drawings.config';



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
  declarations: [DrawingComponent, FileUploadComponent]
})
export class DrawingsModule {
  static forRoot(config: DrawingsConfig): ModuleWithProviders {
    return {
      ngModule: DrawingsModule,
      providers: [{ provide: DrawingsConfig, useValue: config }]
    };
  }
}
