import { Component } from '@angular/core';

@Component({
  selector: 'mep-home-page-footer',
  templateUrl: './home-page-footer.component.html',
  styleUrl: './home-page-footer.component.scss',
  standalone: false
})
export class HomePageFooterComponent {
  currentYear = new Date().getFullYear();

  constructor() {}
}
