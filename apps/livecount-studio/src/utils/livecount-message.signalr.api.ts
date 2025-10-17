import { computed, effect, signal } from '@angular/core';
import { tidAccessToken, userId } from './access';
import { lcMessageProtocol, lcSignalrUrl } from './studio-env';

export class LiveCountSignalrApi {
  readonly connected = computed(() => this.state().connected());

  readonly ready = computed(() => this.state().ready());

  readonly error = computed(() => this.state().error());

  private readonly state = computed(() => {
    if (lcMessageProtocol() !== 'SignalR') {
      return {
        connected: signal(false),
        ready: signal(false),
        error: signal(undefined),
        hub: undefined,
      };
    }

    const url = `${lcSignalrUrl()}`;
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

  constructor() {
    let oldHub: SignalR.Hub.Proxy | undefined;
    effect(() => {
      if (oldHub) {
        oldHub.connection.stop();
      }
      oldHub = this.state().hub;
    });
  }

  sendSignalRMessage(message: { action: string; actionParams: any }) {
    const hub = this.state().hub;
    if (!hub) {
      return;
    }

    const sendMessageMethodName = 'SendMessageToUser';
    const messageString = JSON.stringify(message);
    hub.invoke(sendMessageMethodName, userId(), messageString);
  }
}
