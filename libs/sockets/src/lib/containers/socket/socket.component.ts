import { Component, OnInit, Inject } from '@angular/core';
import { Wss, IWss } from '../../interfaces/Iwss';
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store';
import { map } from 'rxjs/operators';
import { AuthState } from '@hcworkspace/persist';

@Component({
  selector: 'mep-socket',
  templateUrl: './socket.component.html',
  styleUrls: ['./socket.component.scss']
})
export class SocketComponent implements OnInit {
  token: string;
  constructor(@Inject(Wss) private wss: IWss, private store: Store<{auth: AuthState}>,) {
    this.store.select(state => state.auth.accessToken).pipe(
      map(token => (this.token = token)));
   }





  ngOnInit() {
    const connection = this.wss.Connect.toServer('http://localhost:44337/ws', this.token, this, null, null);
  }

}
