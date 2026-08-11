import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ElectricalConnectionType,
  SelectionOptions,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';
import { LoadFacade } from '@hcworkspace/electricaldomain/load/data-access';
import { ConnectionTypeComponent } from 'connection-type';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'mep-load-connection-type',
  imports: [CommonModule, FormsModule, ConnectionTypeComponent],
  templateUrl: './load-connection-type.component.html',
  styleUrl: './load-connection-type.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class LoadConnectionTypeComponent {
  connectionType$: Observable<ElectricalConnectionType | undefined>;
  connectionTypeOptions$: Observable<SelectionOptions<ElectricalConnectionType> | undefined>;

  isInputEnabledSignal: Signal<boolean>;

  constructor(private loadFacade: LoadFacade) {
    this.connectionType$ = loadFacade.connectionType$;
    this.connectionTypeOptions$ = loadFacade.connectionTypeOptions$;

    this.isInputEnabledSignal = loadFacade.inputEnabledSignal;
  }

  onClickConnectionType(connType: ElectricalConnectionType): void {
    this.loadFacade.updateConnectionType(connType);
  }
}
