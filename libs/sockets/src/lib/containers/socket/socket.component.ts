import { Component, OnInit, Inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { map } from 'rxjs/operators';
import { AuthState } from '@hcworkspace/persist';
import { SocketsConfig } from '../../config/sockets.config';
import { SocketsFacade } from '../../+state/sockets.facade';
import {Connect} from '@trimble/sockets';

//import { Wss, IWss } from '../../interfaces/Iwss';

@Component({
  selector: 'mep-socket',
  templateUrl: './socket.component.html',
  styleUrls: ['./socket.component.scss']
})
export class SocketComponent implements OnInit {
  connected$: any;
  token: string;
  connect: Connect
  constructor(

    private socketsFacade: SocketsFacade,
    private store: Store<{ auth: AuthState }>,
    private config: SocketsConfig
  ) {
    this.connect = new Connect();
    this.store.select(state => state.auth.accessToken).pipe(map(token => (this.token = token)));
  }


  ngOnInit() {

    const connection = this.connect.toServer(this.config.socketsURI, this.token, null, null, null);

    this.connected$ = this.socketsFacade.connected$;
  }
}
