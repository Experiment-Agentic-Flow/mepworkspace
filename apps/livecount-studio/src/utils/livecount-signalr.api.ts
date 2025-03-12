import { signal, computed } from '@angular/core';
import { userId, tidAccessToken } from './access';
import { Logger } from './logger';
import { livecountUrl } from './studio-env';

export class LiveCountSignalrApi {
  readonly connected = computed(() => this.state().connected());

  readonly ready = computed(() => this.state().ready());

  readonly error = computed(() => this.state().error());

  private readonly state = computed(() => {
    const url = `${livecountUrl()}/notifications`;
    const hubName = 'NotificationHub';
    const receiveMessageEventName = 'ReceiveMessageToUser';

    const connection = $.hubConnection(url);
    connection.qs = {
      userId: userId(),
      authToken: tidAccessToken(),
    };
    const hub = connection.createHubProxy(hubName);

    const connected = signal(false);
    const ready = signal(false);

    connection.disconnected(() => {
      connected.set(false);
    });

    hub.on(receiveMessageEventName, (messageString: string) => {
      const message = JSON.parse(messageString) as { action: string; actionParams: unknown };

      this.logger.log(`GOT ${message.action}\n${JSON.stringify(message.actionParams)}`);

      if (message.action === 'connectionReady') {
        ready.set(true);
      }
    });

    const error = signal<any>(undefined);

    connection
      .start()
      .done(() => {
        connected.set(true);
      })
      .fail((err) => {
        console.error('Studio error starting connection:', err);
        error.set(err);
      });

    return {
      connected,
      ready,
      error,
      hub,
    };
  });

  constructor(private readonly logger: Logger) {}

  sendSignalRMessage(message: { action: string; actionParams: any }) {
    const sendMessageMethodName = 'SendMessageToUser';
    const messageString = JSON.stringify(message);
    this.state().hub.invoke(sendMessageMethodName, userId(), messageString);
    this.logger.log(`SENT ${message.action}\n${JSON.stringify(message.actionParams)}`);
  }
}
