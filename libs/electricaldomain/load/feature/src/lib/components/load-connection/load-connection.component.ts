import { Component, ChangeDetectionStrategy } from '@angular/core';

import { LoadConnectionTypeComponent } from '../load-connection-type/load-connection-type.component';

@Component({
  selector: 'mep-load-connection',
  imports: [LoadConnectionTypeComponent],
  templateUrl: './load-connection.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./load-connection.component.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class LoadConnectionComponent {}
