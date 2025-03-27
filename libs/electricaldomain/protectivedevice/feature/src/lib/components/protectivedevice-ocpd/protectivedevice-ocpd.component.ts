import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'mep-protectivedevice-ocpd',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './protectivedevice-ocpd.component.html',
  styleUrl: './protectivedevice-ocpd.component.scss',
})
export class ProtectivedeviceOcpdComponent {
  private _projectId: string = '';
  private _ownerId: string = '';
  private _locationId: string = '';

  @Input() set projectId(value: string) {
    this._projectId = value;
    console.log("%cthis._projectId: %s", "background:rgb(235, 248, 248); color: green;", this._projectId);
  }

  @Input() set ownerId(value: string) {
    this._ownerId = value;
    console.log("%cthis._ownerId: %s", "background:rgb(235, 248, 248); color: green;", this._ownerId);
  }

  @Input() set locationId(value: string) {
    this._locationId = value;
    console.log("%cthis._locationId: %s", "background:rgb(235, 248, 248); color: green;", this._locationId);
  }

  constructor() {}
}
