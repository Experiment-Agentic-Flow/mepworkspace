import { Component, OnInit, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { CableFacade } from "../../../../../data-access/src/lib/+state/cable.facade";
import { SelectionOptions } from "../../../../../../common/data-access/src/lib/common.models";
import { CableEntity, GroupingArrangement } from "../../../../../data-access/src/lib/+state/cable.models";
import { setGroupingArrangement } from "../../../../../data-access/src/lib/+state/cable.actions";

@Component({
  selector: 'mep-cable-arrangement',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
  ],
  templateUrl: './cable-arrangement.component.html',
  styleUrls: ['./cable-arrangement.component.scss'],
})
export class CableArrangementComponent implements OnInit {
  constructor(private readonly cableFacade: CableFacade, private readonly store: Store<CableEntity>) {
    this.initialize();
  }

  groupingArrangement: GroupingArrangement | undefined;
  groupingArrangementOptions: SelectionOptions<GroupingArrangement> | undefined;

  ngOnInit(): void {}

  initialize(): void {
    //console.log('initialize in mep-cable-arrangement');

    this.cableFacade.groupedCablesSettings$.pipe().subscribe(groupedCablesSettings => {
      //console.log('%cIn groupedCablesSettings$.pipe() in mep-cable-arrangement', 'background: black; color: LightGreen');

      this.groupingArrangement = groupedCablesSettings?.groupingArrangement;
    });

    this.cableFacade.groupedCablesSettingsOptions$.pipe().subscribe(groupedCablesSettingsOpts => {
      //console.log('%cIn groupedCablesSettingsOptions$.pipe() in mep-cable-arrangement', 'background: black; color: LightGreen');

      this.groupingArrangementOptions = groupedCablesSettingsOpts?.groupingArrangement;
    });
  }

  showCableArrangementComponent(): boolean {
    return this.groupingArrangementOptions !== undefined && this.groupingArrangementOptions.available;
  }

  onUpdateGroupingArrangement(): void {
    console.log("Entered the \"onUpdateGroupingArrangement\" function");

    console.log("Called the \"setGroupingArrangement\" action");
    this.store.dispatch(setGroupingArrangement({ groupingArrangement: this.groupingArrangement! }));
  }

  //
  // Strings
  //

  getStringArrangement(): string {
    // en string
    return "Arrangement";

    // nl string
    //return "Rangschikking";
  }
}