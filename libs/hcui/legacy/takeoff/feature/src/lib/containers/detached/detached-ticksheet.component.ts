import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'mep-detached-ticksheet',
  templateUrl: './detached-ticksheet.component.html',
  styleUrls: ['./detached-ticksheet.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetachedTicksheetComponent {}
