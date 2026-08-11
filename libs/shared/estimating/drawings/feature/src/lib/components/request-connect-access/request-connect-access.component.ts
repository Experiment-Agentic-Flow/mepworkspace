import { Component, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-request-connect-access',
  templateUrl: './request-connect-access.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./request-connect-access.component.scss'],
})
export class RequestConnectAccessComponent {
  @Output() close = new EventEmitter();

  onClose() {
    this.close.emit();
  }
}
