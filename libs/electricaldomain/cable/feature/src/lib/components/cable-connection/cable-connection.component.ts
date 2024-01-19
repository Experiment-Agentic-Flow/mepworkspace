import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { CableEarthFaultDisconnectionLimitUiComponent } from '../cable-earth-fault-disconnection-limit/cable-earth-fault-disconnection-limit.ui';
import { CablePhaseUi } from '../cable-phase/cable-phase.ui';
@Component({
  selector: 'mep-cable-connection',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  standalone: true,
  imports: [
    CommonModule,
    CableEarthFaultDisconnectionLimitUiComponent,
    CablePhaseUi,
  ],
  templateUrl: './cable-connection.component.html',
  styleUrls: ['./cable-connection.component.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class CableConnectionComponent implements OnInit {
  constructor() {}

  ngOnInit(): void { }
}
