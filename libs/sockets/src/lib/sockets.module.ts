import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SocketComponent } from './containers/socket/socket.component';
import { SocketService } from './services/socket.service';
import { ConnectedStatusComponent } from './components/connected-status/connected-status.component';

@NgModule({
  imports: [CommonModule],
  declarations: [SocketComponent, ConnectedStatusComponent],
  providers: [SocketService]
})
export class SocketsModule {}
