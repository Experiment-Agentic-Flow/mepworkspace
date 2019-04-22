import { Component, OnInit } from '@angular/core';
import { IConnectionListener } from '../../models/IConnectionListener';
import { IConnection } from '../../models/IConnection';
import { Message, IMessage } from '../../models/Message';
import { MessageType } from '../../models/MessageType';

@Component({
  selector: 'mep-socket',
  templateUrl: './socket.component.html',
  styleUrls: ['./socket.component.scss']
})
export class SocketComponent implements OnInit {

  constructor() { }

  ngOnInit() {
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
      protocols?: string | string[]) {

      this.listener = listener;
      this.messageKeyPrefix = messageKeyPrefix;

      const s = this.socket = new WebSocket(url, protocols);

      s.onopen = this.onSocketOpen;
      s.onclose = this.onSocketClose;
      s.onerror = this.onSocketError;
      s.onmessage = this.onSocketMessage;

      this.sendMessage(
          new Message(
              MessageType.WsAuth,
              accessToken)
      );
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

  private needsPrefix(type: MessageType): boolean {
      if (type === MessageType.WsSubscribe ||
          type === MessageType.WsUnsubscribe ||
          type === MessageType.WsNotify) {

          return !!this.messageKeyPrefix;
      }

      return false;
  }

  private onSocketMessage(message: MessageEvent) {
      this.listener.onMessage(this, message.data);
  }

  private onSocketOpen(event: Event) {
      if (this.listener.onOpen) {
          this.listener.onOpen(this, event);
      }
  }

  private onSocketClose(event: CloseEvent) {
      if (this.listener.onClose) {
          this.listener.onClose(this, event);
      }
  }

  private onSocketError(event: Event) {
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
      protocols?: string | string[]): IConnection {

      const connection = new WssConnection();

      connection.connect(url, accessToken, listener, messageKeyPrefix, protocols);

      return connection;
  }
}
