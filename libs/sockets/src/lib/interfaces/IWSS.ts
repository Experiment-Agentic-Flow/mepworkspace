import { InjectionToken, ValueProvider } from '@angular/core';

interface IWss {
  connect: (url, listener, messageKeyPrefix, protocols) => void;
  sendMessage: (message: any) => void;
  close: (code, reason) => void;
  needsPrefix: (type) => void;
  onSocketMessage: (message) => void;
  onSocketOpen: (type) => void;
  onSocketClose: (type) => void;
  onSocketError: (type) => void;
}

const Wss: InjectionToken<IWss> = new InjectionToken<IWss>('Wss');
const WssProvider: ValueProvider = { provide: Wss, useValue: window['Wss'] };

export { IWss, Wss, WssProvider };
