import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import {
  ElectricalConnectionType,
  SelectionOptions,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { ConnectionTypeComponent } from 'connection-type';

@Component({
  selector: 'mep-cable-connection-type',
  imports: [CommonModule, FormsModule, ConnectionTypeComponent],
  templateUrl: './cable-connection-type.component.html',
  styleUrl: './cable-connection-type.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class CableConnectionTypeComponent {
  connectionType$: Observable<ElectricalConnectionType | undefined>;
  connectionTypeOptions$: Observable<SelectionOptions<ElectricalConnectionType> | undefined>;

  isInputEnabledSignal: Signal<boolean>;

  constructor(private cableFacade: CableFacade) {
    this.connectionType$ = cableFacade.connectionType$;
    this.connectionTypeOptions$ = cableFacade.connectionTypeOptions$;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  onClickConnectionType(connType: ElectricalConnectionType): void {
    this.cableFacade.updateConnectionType(connType);
  }
}
