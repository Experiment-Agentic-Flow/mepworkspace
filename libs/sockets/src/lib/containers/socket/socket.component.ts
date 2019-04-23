import { Component, OnInit } from '@angular/core';
import { IConnectionListener } from '../../models/IConnectionListener';
import { IConnection } from '../../models/IConnection';
import { Message, IMessage } from '../../models/Message';
import { MessageType } from '../../models/MessageType';
import { SocketsConfig } from '../../config/sockets.config';
import { map } from 'rxjs/operators';
import { AuthFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-socket',
  templateUrl: './socket.component.html',
  styleUrls: ['./socket.component.scss']
})
export class SocketComponent implements OnInit {
  token: string;
  connect: Connect;
  connection: any;
  listener: IConnectionListener = {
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
  constructor(private config: SocketsConfig, private authFacade: AuthFacade) {}

  ngOnInit() {
    this.connect = new Connect();
    const authSub = this.authFacade.token$.subscribe(token => {
      this.token = token;
      this.connection = this.connect.toServer(this.config.socketsURI, this.token, this.listener);
    });
  }
}

class WssConnection implements IConnection {
  public socket: WebSocket;
  public listener: IConnectionListener;
  public messageKeyPrefix?: string;

  public get rawSocket(): WebSocket {
    return this.socket;
  }

  public connect(
    url: string,
    accessToken: string,
    listener: IConnectionListener,
    messageKeyPrefix?: string,
    protocols?: string | string[]
  ) {
    this.listener = listener;
    this.messageKeyPrefix = messageKeyPrefix;

    const s = (this.socket = new WebSocket(url, protocols));

    //  s.onopen = this.onSocketOpen;
    s.onopen = event => {
      if (this.listener.onOpen) {
        this.listener.onOpen(this, event);
        this.sendMessage(new Message(MessageType.WsAuth, accessToken));
      }
    };

    //   s.onclose = this.onSocketClose;
    s.onclose = event => {
      if (this.listener.onClose) {
        this.listener.onClose(this, event);
      }
    };
    //  s.onerror = this.onSocketError;

    s.onerror = event => {
      if (this.listener.onError) {
        this.listener.onError(this, event);
      }
    };

    //  s.onmessage = this.onSocketMessage;

    s.onmessage = message => {
      if (this.listener.onMessage) {
        this.listener.onMessage(this, message.data);
      }
    };

    // this.sendMessage(
    //     new Message(
    //         MessageType.WsAuth,
    //         accessToken)
    // );
  }

  public sendMessage(message: IMessage) {
    if (this.needsPrefix(message.type)) {
      message = { ...message };
      message.key = this.messageKeyPrefix + '/' + message.key;
    }

    this.socket.send(JSON.stringify(message));
  }

  public close(code?: number, reason?: string) {
    this.socket.close(code, reason);
  }

  public needsPrefix(type: MessageType): boolean {
    if (type === MessageType.WsSubscribe || type === MessageType.WsUnsubscribe || type === MessageType.WsNotify) {
      return !!this.messageKeyPrefix;
    }

    return false;
  }

  public onSocketMessage(message: MessageEvent) {
    this.listener.onMessage(this, message.data);
  }

  public onSocketOpen(event: Event) {
    if (this.listener.onOpen) {
      this.listener.onOpen(this, event);
    }
  }

  public onSocketClose(event: CloseEvent) {
    if (this.listener.onClose) {
      this.listener.onClose(this, event);
    }
  }

  public onSocketError(event: Event) {
    if (this.listener.onError) {
      this.listener.onError(this, event);
    }
  }
}

class Connect {
  public toServer(
    url: string,
    accessToken: string,
    listener: IConnectionListener,
    messageKeyPrefix?: string,
    protocols?: string | string[]
  ): IConnection {
    const connection = new WssConnection();

    connection.connect(
      url,
      accessToken,
      listener,
      messageKeyPrefix,
      protocols
    );

    return connection;
  }
}
