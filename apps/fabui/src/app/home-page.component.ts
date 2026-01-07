import { Component } from '@angular/core';
import { HomeComponent } from './home.component';

@Component({
  selector: 'fabui-home-page',
  standalone: true,
  imports: [HomeComponent],
  template: `<mep-home />`,
})
export class HomePageComponent {}
