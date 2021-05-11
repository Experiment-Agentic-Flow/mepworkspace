import { Router } from '@angular/router';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { NotificationsFacade } from '../src/app/+state/notifications/notifications.facade';

export const routerStub: Router = <any>{
  navigate: jasmine.createSpy('Router.navigate'),
};

export const storeStub: Store<any> = <any>{
  select: () => of(),
  dispatch: jasmine.createSpy('Store.dispatch'),
  pipe: () => of(),
};

export const navigatorStub = <any>{
  languages: jasmine.createSpy('window.navigator.languages').and.returnValue(['en-US']),
  language: jasmine.createSpy('window.navigator.language').and.returnValue('en-US'),
}

export const notificationsFacadeStub: NotificationsFacade = <any>{
  notificationsStatus$: of()
}

export const windowStub = <any>{
  location: <any>{
    href: '',
  },
  navigator: navigatorStub,
};

export const httpClientStub = <any>{
  get: jasmine.createSpy('HttpClient.get'),
  post: jasmine.createSpy('HttpClient.post'),
  put: jasmine.createSpy('HttpClient.put'),
  delete: jasmine.createSpy('HttpClient.delete'),
  patch: jasmine.createSpy('HttpClient.patch'),
  head: jasmine.createSpy('HttpClient.head'),
}