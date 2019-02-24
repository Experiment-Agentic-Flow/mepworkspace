import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SocketComponent } from './socket/socket.component';
import { ConnectedStatusComponent } from './connected-status/connected-status.component';

@NgModule({
  imports: [CommonModule],
  declarations: [SocketComponent, ConnectedStatusComponent]
})
export class SocketsModule {}
