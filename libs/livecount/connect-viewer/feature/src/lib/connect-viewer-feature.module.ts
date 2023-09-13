import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConnectViewerComponent } from '././components/connect-viewer/connect-viewer.component';
import { ConnectViewerConfig } from './config/connect-viewer.config';
import { LivecountModelsModelModule } from '@hcworkspace/livecount/models/model';

@NgModule({
  imports: [CommonModule, LivecountModelsModelModule],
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
