import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConnectViewerComponent } from '././components/connect-viewer/connect-viewer.component';
import { ConnectViewerConfig } from './config/connect-viewer.config';

@NgModule({
  imports: [CommonModule],
  declarations: [ConnectViewerComponent],
  exports: [ConnectViewerComponent],
})
export class ConnectViewerFeatureModule {
  static forRoot(config: ConnectViewerConfig): ModuleWithProviders<ConnectViewerFeatureModule> {
    return {
      ngModule: ConnectViewerFeatureModule,
      providers: [{ provide: ConnectViewerConfig, useValue: config }],
    };
  }
}
