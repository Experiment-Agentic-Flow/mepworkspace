import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ElectricalConnectionType, SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';
import { DistributionBoardFacade } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { ConnectionTypeComponent } from 'connection-type';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'mep-db-connection-type',
  standalone: true,
  imports: [CommonModule, FormsModule, ConnectionTypeComponent],
  templateUrl: './distributionboard-connection-type.component.html',
  styleUrl: './distributionboard-connection-type.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class DistributionboardConnectionTypeComponent {
  connectionType$ : Observable<ElectricalConnectionType | undefined>;
  connectionTypeOptions$ : Observable<SelectionOptions<ElectricalConnectionType> | undefined>;
  
  constructor(private dbFacade: DistributionBoardFacade) {
    this.connectionType$ = dbFacade.connectionType$;
    this.connectionTypeOptions$ = dbFacade.connectionTypeOptions$;
  }

  onClickConnectionType(connType: ElectricalConnectionType): void {
    this.dbFacade.updateConnectionType(connType);
  }
}
