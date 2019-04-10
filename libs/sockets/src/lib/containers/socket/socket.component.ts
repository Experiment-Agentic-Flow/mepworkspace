import { Component, OnInit, Inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { map } from 'rxjs/operators';
import { AuthState } from '@hcworkspace/persist';
import { SocketsConfig } from '../../config/sockets.config';
import { SocketsFacade } from '../../+state/sockets.facade';
import { Connect, IConnection } from '@trimble/sockets';

//import { Wss, IWss } from '../../interfaces/Iwss';

@Component({
  selector: 'mep-socket',
  templateUrl: './socket.component.html',
  styleUrls: ['./socket.component.scss']
})
export class SocketComponent implements OnInit {
  connected$: any;
  token: string;
  connect: Connect;

  messageHandler = {
    onMessage(connection: IConnection, message: string) {
      console.log('onMessage called: ', message);
    },

    onOpen(connection: IConnection, event: Event) {
      console.log('onOpen called.');
    },

    onClose(connection: IConnection, event: CloseEvent) {
      console.log('onClose called.');
    },

    onError(connection: IConnection, event: Event) {
      console.log('onError called.');
    }
  };

  constructor(
    private socketsFacade: SocketsFacade,
    private store: Store<{ auth: AuthState }>,
    private config: SocketsConfig
  ) {
    this.connect = new Connect();
    this.store.select(state => state.auth.accessToken).pipe(map(token => (this.token = token)));
  }

  ngOnInit() {
    const connection = this.connect.toServer(this.config.socketsURI, 'c474c5e058f82a897d93310e83b7cb3a', this.messageHandler);

    this.connected$ = this.socketsFacade.connected$;
  }
}
