import { Component } from '@angular/core';
import { TranslocoModule } from '@ngneat/transloco';

@Component({
  selector: 'fabui-hello-world',
  standalone: true,
  imports: [TranslocoModule],
  template: `<h1>{{ 'helloWorld' | transloco }}</h1>`
})
export class HelloWorldComponent {}
