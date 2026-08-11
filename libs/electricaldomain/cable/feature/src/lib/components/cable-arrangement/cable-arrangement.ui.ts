import { Component, Signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  CableFacade,
  GroupedCablesSettings,
  GroupedCablesSettingsOptions,
  GroupingArrangement,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'mep-cable-arrangement-ui',
  imports: [CommonModule, FormsModule, MatSelectModule, TranslocoDirective],
  templateUrl: './cable-arrangement.ui.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./cable-arrangement.ui.scss'],
})
export class CableArrangementUi {
  groupingArrangement$: Observable<GroupingArrangement | undefined>;
  groupingArrangementOpts$: Observable<SelectionOptions<GroupingArrangement> | undefined>;
  isInputEnabledSignal: Signal<boolean>;

  constructor(private cableFacade: CableFacade) {
    this.groupingArrangement$ = cableFacade.groupingArrangement$;
    this.groupingArrangementOpts$ = cableFacade.groupingArrangementOpts$;
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
  }

  onUpdateArrangement(event: MatSelectChange): void {
    this.cableFacade.updateGrpArrangement(event.value);
  }
}
