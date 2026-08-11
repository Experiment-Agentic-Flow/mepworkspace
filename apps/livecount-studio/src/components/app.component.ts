import { Component, inject, Injector, ChangeDetectionStrategy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { setStoredSignalInjector } from '../utils/stored-signal';

@Component({
  imports: [RouterModule],
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<router-outlet></router-outlet>`,
})
export class AppComponent {
  constructor() {
    setStoredSignalInjector(inject(Injector));
  }
}
