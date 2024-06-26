import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadPhaseComponent } from '../load-phase/load-phase.component';
import { LoadConnectionTypeComponent } from '../load-connection-type/load-connection-type.component';

@Component({
  selector: 'mep-load-connection',
  standalone: true,
  imports: [CommonModule,
    LoadPhaseComponent,
    LoadConnectionTypeComponent],
  templateUrl: './load-connection.component.html',
  styleUrls: ['./load-connection.component.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class LoadConnectionComponent { }