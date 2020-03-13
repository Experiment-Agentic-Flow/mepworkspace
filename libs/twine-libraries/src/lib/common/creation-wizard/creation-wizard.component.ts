import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { Key } from '@grapecity/wijmo';

@Component({
  selector: 'creation-wizard',
  templateUrl: './creation-wizard.component.html',
  styleUrls: ['./creation-wizard.component.css'],
  host: {
    '(document:keyup)': 'onKeyUp($event)'
  }
})
// Simple wrapper for various creation wizards
export class CreationWizardComponent {
  @Input() callerUrl: string;
  @Input() returnUrl: string;

  constructor(private router: Router) {}

  onKeyUp(event: KeyboardEvent) {
    if (event.keyCode === Key.Escape) {
      this.cancel();
    }
  }
  onTabKeyEscape(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.cancel();
    }
  }

  cancel() {
    if (this.router.url.match(this.callerUrl)) {//'/libraries/costs/create'
      this.router.navigate([this.returnUrl]);//'/libraries'
    }
  }
}