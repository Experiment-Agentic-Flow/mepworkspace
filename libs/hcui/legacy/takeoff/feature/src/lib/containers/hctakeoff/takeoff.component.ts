import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'mep-takeoff',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './takeoff.component.html',
  styleUrls: ['./takeoff.component.scss'],
})
export class TakeoffComponent {}
