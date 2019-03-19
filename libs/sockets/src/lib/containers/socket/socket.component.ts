import { Component, OnInit, Inject } from '@angular/core';
import { Wss, IWss } from '../../interfaces/Iwss';
import { Store } from '@ngrx/store';
import { map } from 'rxjs/operators';
import { AuthState } from '@hcworkspace/persist';
import { SocketsConfig } from '../../config/sockets.config';
import { SocketsFacade } from '../../+state/sockets.facade';

@Component({
  selector: 'mep-socket',
  templateUrl: './socket.component.html',
  styleUrls: ['./socket.component.scss']
})
export class SocketComponent implements OnInit {
  connected$: any;
  token: string;
  constructor(
    @Inject(Wss) private wss: IWss,
    private socketsFacade: SocketsFacade,
  private store: Store<{auth: AuthState}>,
  private config: SocketsConfig) {

    this.store.select(state => state.auth.accessToken).pipe(
      map(token => (this.token = token)));
   }





  ngOnInit() {
    const connection = this.wss.Connect.toServer(this.config.socketsURI, this.token, this, null, null);

    this.connected$ = this.socketsFacade.connected$;

  }

}
