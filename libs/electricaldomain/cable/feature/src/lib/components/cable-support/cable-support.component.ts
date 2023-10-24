import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { CableFacade } from "../../../../../data-access/src/lib/+state/cable.facade";
import { SelectionOptions } from "../../../../../../common/data-access/src/lib/common.models";
import { CableEntity } from "../../../../../data-access/src/lib/+state/cable.models";
import { setNoOfSupports } from "../../../../../data-access/src/lib/+state/cable.actions";

@Component({
  selector: 'mep-cable-support',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
  ],
  templateUrl: './cable-support.component.html',
  styleUrls: ['./cable-support.component.scss'],
})
export class CableSupportComponent implements OnInit {
  constructor(private readonly cableFacade: CableFacade, private readonly store: Store<CableEntity>) {
    this.initialize();
  }

  noOfSupports: number | undefined;
  noOfSupportsOptions: SelectionOptions<number> | undefined;
  noInGroup: number | undefined;

  ngOnInit(): void {}

  initialize(): void {
    //console.log('initialize in mep-cable-support');

    this.cableFacade.groupedCablesSettings$.pipe().subscribe(groupedCablesSettings => {
      //console.log('%cIn groupedCablesSettings$.pipe() in mep-cable-support', 'background: black; color: LightGreen');

      this.noOfSupports = groupedCablesSettings?.noOfSupports;
      this.noInGroup = groupedCablesSettings?.noInGroup;
    });

    this.cableFacade.groupedCablesSettingsOptions$.pipe().subscribe(groupedCablesSettingsOpts => {
      //console.log('%cIn groupedCablesSettingsOptions$.pipe() in mep-cable-support', 'background: black; color: LightGreen');

      this.noOfSupportsOptions = groupedCablesSettingsOpts?.noOfSupports;
    });
  }

  showCableSupportComponent(): boolean {
    return this.noOfSupports != undefined && this.noInGroup != undefined &&
      this.noOfSupportsOptions !== undefined && this.noOfSupportsOptions.available;
  }

  onUpdateNoOfSupports(): void {
    console.log("Entered the \"onUpdateNoOfSupports\" function");

    console.log("Called the \"setNoOfSupports\" action");
    this.store.dispatch(setNoOfSupports({ noOfSupports: this.noOfSupports! }));
  }

  get numberOfCircuitsPerSupport(): string {
    if (this.noInGroup == undefined || this.noOfSupports == undefined || this.noOfSupports == 0) {
      return "";
    }

    return Math.ceil(this.noInGroup/this.noOfSupports).toString();
  }
  set numberOfCircuitsPerSupport(value: number) {
    // set for numberOfCircuitsPerSupport is not used,
    // but needs to be present so the HTML input, that uses numberOfCircuitsPerSupport, can work.
  }

  //
  // Strings
  //

  getStringSupports(): string {
    // en string
    return "Supports";

    // nl string
    //return "Dragers";
  }

  getStringNumberOfSupports(): string {
    // en string
    return "Number of supports";

    // nl string
    //return "Aantal dragers";
  }

  getStringNumberOfCircuitsPerSupport(): string {
    // en string
    return "Number of circuits per support";

    // nl string
    //return "Aantal stroomkringen per drager";
  }
}