import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { CableEarthFaultDisconnectionLimitUiComponent } from '../cable-earth-fault-disconnection-limit/cable-earth-fault-disconnection-limit.ui';
import { CableConnectionTypeComponent } from '../cable-connection-type/cable-connection-type.component';
@Component({
    selector: 'mep-cable-connection',
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    imports: [
        CommonModule,
        CableEarthFaultDisconnectionLimitUiComponent,
        CableConnectionTypeComponent
    ],
    templateUrl: './cable-connection.component.html',
    styleUrls: ['./cable-connection.component.scss', '../../../../../../common/styles/common.styles.scss']
})
export class CableConnectionComponent {}
