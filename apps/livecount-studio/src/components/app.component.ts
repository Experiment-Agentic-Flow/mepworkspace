import { Component, inject, Injector } from '@angular/core';
import { RouterModule } from '@angular/router';
import { setStoredSignalInjector } from '../utils/stored-signal';

@Component({
  imports: [RouterModule],
  selector: 'app-root',
  template: `<router-outlet></router-outlet>`,
})
export class AppComponent {
  constructor() {
    setStoredSignalInjector(inject(Injector));
  }
}
