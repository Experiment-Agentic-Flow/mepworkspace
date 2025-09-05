import { Component } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'fabui-home',
  standalone: true,
  imports: [TranslocoModule],
  template: `<h1>{{ 'helloWorld' | transloco }}</h1>`
})
export class HomeComponent {}
