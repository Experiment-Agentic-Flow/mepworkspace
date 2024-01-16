import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { LoadEarthFaultDisconnectionLimitComponent } from '../load-earth-fault-disconnection-limit/load-earth-fault-disconnection-limit.component';
import { LoadLoadingComponent } from '../load-loading/load-loading.component';
import { LoadPhaseComponent } from "../load-phase/load-phase.component";
import { LoadTypeComponent } from "../load-type/load-type.component";

@Component({
    selector: 'mep-load-details',
    standalone: true,
    templateUrl: './load-details.component.html',
    styleUrls: ['./load-details.component.scss', '../../../../../../common/styles/common.styles.scss'],
    imports: [
        CommonModule,
        LoadTypeComponent,
        LoadLoadingComponent,
        LoadPhaseComponent,
        LoadEarthFaultDisconnectionLimitComponent,
    ]
})
export class LoadDetailsComponent implements OnInit {
  constructor() {}

  ngOnInit(): void { }
}
