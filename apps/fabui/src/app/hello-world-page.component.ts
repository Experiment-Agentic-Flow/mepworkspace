import { Component } from '@angular/core';
import { HomeComponent } from './hello-world.component';

@Component({
  selector: 'fabui-home-page',
  standalone: true,
  imports: [HomeComponent],
  template: `
    <section style="margin:2rem auto;max-width:600px;text-align:center;">
      <fabui-home />
    </section>
  `,
})
export class HomePageComponent {}
