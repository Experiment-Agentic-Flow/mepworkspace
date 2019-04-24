import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SocketComponent } from './containers/socket/socket.component';
import { SocketService } from './services/socket.service';
import { ConnectedStatusComponent } from './components/connected-status/connected-status.component';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { SOCKETS_FEATURE_KEY, initialState as socketsInitialState, socketsReducer } from './+state/sockets.reducer';
import { SocketsEffects } from './+state/sockets.effects';
import { SocketsConfig } from './config/sockets.config';
import { CommandBrokerModule } from '@hcworkspace/command-broker';
import { WssProvider } from './interfaces/IwssConnect';




@NgModule({
  imports: [
    CommonModule,
    CommandBrokerModule,
    StoreModule.forFeature(SOCKETS_FEATURE_KEY, socketsReducer, { initialState: socketsInitialState }),
    EffectsModule.forFeature([SocketsEffects])
  ],
  declarations: [SocketComponent, ConnectedStatusComponent],
  providers: [SocketService, WssProvider],
  exports:[SocketComponent, ConnectedStatusComponent]
})
export class SocketsModule {
  static forRoot(config: SocketsConfig): ModuleWithProviders {
    return {
      ngModule: SocketsModule,
      providers: [{ provide: SocketsConfig, useValue: config }]
    };
  }
}
