import { Component } from '@angular/core';
import { TranslocoModule } from '@ngneat/transloco';

@Component({
  selector: 'fabui-home',
  template: `<h1>{{ 'helloWorld' | transloco }}</h1>`
})
export class HomeComponent {}
