import { Component } from '@angular/core';
import { HelloWorldComponent } from './hello-world.component';

@Component({
  selector: 'fabui-hello-world-page',
  standalone: true,
  imports: [HelloWorldComponent],
  template: `
    <section style="margin:2rem auto;max-width:600px;text-align:center;">
      <fabui-hello-world />
    </section>
  `,
})
export class HelloWorldPageComponent {}
