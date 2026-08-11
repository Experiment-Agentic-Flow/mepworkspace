import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ElectricalConnectionType,
  SelectionOptions,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';
import { SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { ConnectionTypeComponent } from 'connection-type';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'mep-supply-connection-type',
  imports: [CommonModule, FormsModule, ConnectionTypeComponent],
  templateUrl: './supply-connection-type.component.html',
  styleUrl: './supply-connection-type.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SupplyConnectionTypeComponent {
  connectionType$: Observable<ElectricalConnectionType | undefined>;
  connectionTypeOptions$: Observable<SelectionOptions<ElectricalConnectionType> | undefined>;
  isInputEnabledSignal: Signal<boolean>;

  constructor(private supplyFacade: SupplyFacade) {
    this.connectionType$ = supplyFacade.connectionType$;
    this.connectionTypeOptions$ = supplyFacade.connectionTypeOptions$;
    this.isInputEnabledSignal = supplyFacade.inputEnabledSignal;
  }

  onClickConnectionType(connType: ElectricalConnectionType): void {
    this.supplyFacade.updateConnectionType(connType);
  }
}
