import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ElectricalConnectionType,
  SelectionOptions,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';
import { DistributionBoardFacade } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { ConnectionTypeComponent } from 'connection-type';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'mep-db-connection-type',
  imports: [CommonModule, FormsModule, ConnectionTypeComponent],
  templateUrl: './distributionboard-connection-type.component.html',
  styleUrl: './distributionboard-connection-type.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DistributionboardConnectionTypeComponent {
  connectionType$: Observable<ElectricalConnectionType | undefined>;
  connectionTypeOptions$: Observable<SelectionOptions<ElectricalConnectionType> | undefined>;
  isInputEnabledSignal: Signal<boolean>;

  constructor(private dbFacade: DistributionBoardFacade) {
    this.connectionType$ = dbFacade.connectionType$;
    this.connectionTypeOptions$ = dbFacade.connectionTypeOptions$;
    this.isInputEnabledSignal = dbFacade.isInputEnabledSignal;
  }

  onClickConnectionType(connType: ElectricalConnectionType): void {
    this.dbFacade.updateConnectionType(connType);
  }
}
