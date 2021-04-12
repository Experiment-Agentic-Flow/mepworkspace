import { Router } from '@angular/router';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';

export const routerStub: Router = <any>{
  navigate: jasmine.createSpy('Router.navigate'),
};

export const storeStub: Store<any> = <any>{
  select: () => of(),
  dispatch: jasmine.createSpy('Store.dispatch'),
  pipe: () => of(),
};

export const windowStub = <any>{
  location: <any>{
    href: '',
  },
};
