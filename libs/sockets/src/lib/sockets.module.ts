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
 
@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(SOCKETS_FEATURE_KEY, socketsReducer, { initialState: socketsInitialState }),
    EffectsModule.forFeature([SocketsEffects])
  ],
  declarations: [SocketComponent, ConnectedStatusComponent],
  providers: [SocketService],
  exports:[SocketComponent, ConnectedStatusComponent]
})
export class SocketsModule {
  static forRoot(config: SocketsConfig): ModuleWithProviders<SocketsModule> {
    return {
      ngModule: SocketsModule,
      providers: [{ provide: SocketsConfig, useValue: config }]
    };
  }
}
