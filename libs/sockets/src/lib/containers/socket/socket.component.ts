import { Component, OnInit } from '@angular/core';
import { IConnectionListener } from '../../models/IConnectionListener';
import { IConnection } from '../../models/IConnection';

import { SocketsConfig } from '../../config/sockets.config';
import { AuthFacade } from '@hcworkspace/persist';
import { Connect } from '../../socket-lib/connect';
import { SocketsFacade } from '../../+state/sockets.facade';
import { CommandBrokerService } from 'libs/command-broker/src/lib/services/command-broker.service';

@Component({
  selector: 'mep-socket',
  templateUrl: './socket.component.html',
  styleUrls: ['./socket.component.scss']
})
export class SocketComponent implements OnInit {
  token: string;
  connect: Connect;
  connected$: any;
  connection: any;
  listener: IConnectionListener = {
    socketFacade: null,
    commandBrokerService: null,
    onMessage(connection: IConnection, message: any) {
      this.commandBrokerService.processCommand(message);
      console.log('onMessage called: ', message);
    },

    onOpen(connection: IConnection, event: Event) {
      this.socketFacade.connectSocket();
      console.log('onOpen called.');
    },

    onClose(connection: IConnection, event: CloseEvent) {
      this.socketFacade.disconnectSocket();
      console.log('onClose called.');
    },

    onError(connection: IConnection, event: Event) {
      console.log('onError called.');
    }
  };
  constructor(private config: SocketsConfig,
    private authFacade: AuthFacade,
    private socketsFacade: SocketsFacade,
    private commandBrokerService: CommandBrokerService) {
    this.listener.socketFacade = socketsFacade;
    this.listener.commandBrokerService = commandBrokerService;
  }

  ngOnInit() {
    this.connect = new Connect();
    const authSub = this.authFacade.token$.subscribe(token => {
      this.token = token;
      this.connection = this.connect.toServer(this.config.socketsURI, this.token, this.listener);
    });

    this.connected$ = this.socketsFacade.connected$;
  }
}



