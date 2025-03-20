import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { KeyboardEventKey } from '../common/keyboard';

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'creation-wizard',
  templateUrl: './creation-wizard.component.html',
  styleUrls: ['./creation-wizard.component.css'],
  host: {
    '(document:keyup)': 'onKeyUp($event)'
  },
  standalone: false
})
// Simple wrapper for various creation wizards
export class CreationWizardComponent {
  @Input() callerUrl: string;
  @Input() returnUrl: string;

  constructor(private router: Router) {}

  onKeyUp(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Escape) {
      this.cancel();
    }
  }
  onTabKeyEscape(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.cancel();
    }
  }

  cancel() {
    if (this.router.url.match(this.callerUrl)) {//'/libraries/costs/create'
      this.router.navigate([this.returnUrl]);//'/libraries'
    }
  }
}
