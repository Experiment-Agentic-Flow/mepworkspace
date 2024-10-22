import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-home-page-footer',
  templateUrl: './home-page-footer.component.html',
  styleUrl: './home-page-footer.component.scss',
})
export class HomePageFooterComponent {
  @Output() disclaimerClicked = new EventEmitter<void>();

  currentYear = new Date().getFullYear();

  constructor() {}

  onDisclaimerClick() {
    this.disclaimerClicked.emit();
  }
}
