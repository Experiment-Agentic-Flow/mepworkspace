import { InjectionToken, ValueProvider } from '@angular/core';

interface IWss {

  Connect: IConnect;
  sendMessage: (message: any) => void;
  close: (code, reason) => void;
  needsPrefix: (type) => void;
  onSocketMessage: (message) => void;
  onSocketOpen: (type) => void;
  onSocketClose: (type) => void;
  onSocketError: (type) => void;
}

interface IConnect {
  toServer: (url, accessToken, listener, messageKeyPrefix, protocols) => void;
}

const Wss: InjectionToken<IWss> = new InjectionToken<IWss>('wss');
const WssProvider: ValueProvider = { provide: Wss, useValue: window['wss'] };

export { IWss, Wss, WssProvider };
