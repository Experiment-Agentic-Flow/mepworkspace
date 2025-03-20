import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-request-connect-access',
  templateUrl: './request-connect-access.component.html',
  styleUrls: ['./request-connect-access.component.scss'],
  standalone: false
})
export class RequestConnectAccessComponent {
  @Output() close = new EventEmitter();

  onClose() {
    this.close.emit();
  }
}
