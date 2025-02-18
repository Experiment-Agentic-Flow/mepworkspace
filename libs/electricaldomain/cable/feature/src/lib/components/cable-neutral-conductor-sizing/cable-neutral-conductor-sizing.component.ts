import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { CableEntity, CableNeutral, NeutralSizeConductorOptions } from "../../../../../data-access/src/lib/+state/cable.models";
import { CableFacade } from "../../../../../data-access/src/lib/+state/cable.facade";
import { setReducedNeutral, setReducedNeutralSizeId } from "../../../../../data-access/src/lib/+state/cable.actions";

@Component({
	selector: 'mep-cable-neutral-conductor-sizing',
  templateUrl: './cable-neutral-conductor-sizing.component.html',
  styleUrls: ['./cable-neutral-conductor-sizing.component.scss'],
  standalone: false
})
export class CableNeutralConductorSizingComponent implements OnInit {
  constructor(private readonly cableFacade: CableFacade, private readonly store: Store<CableEntity>) {
    this.initialize();
  }

  cableNeutralSetting: CableNeutral | undefined;
  cableNeutralSettingOptions: NeutralSizeConductorOptions | undefined;

  ngOnInit(): void {}

  initialize(): void {
    //console.log('initialize in mep-cable-neutral-conductor-sizing');

    this.cableFacade.fetchedCable$.pipe().subscribe((cable => {
      //console.log('%cIn fetchedCable$.pipe() in mep-cable-neutral-conductor-sizing', 'background: black; color: LightGreen');

      if (cable !== null && cable !== undefined) {
        this.cableNeutralSetting = cable.cableNeutralSetting;
      }
    }));

    this.cableFacade.fetchedCableNeutralSettingOptions$.pipe().subscribe(cableNeutralSettingOptionsOpts => {
      //console.log('%cIn fetchedCableNeutralSettingOptions$.pipe() in mep-cable-neutral-conductor-sizing', 'background: black; color: LightGreen');

      this.cableNeutralSettingOptions = cableNeutralSettingOptionsOpts;
    });
  }

  showReducedNeutralSizeSettings(): boolean {
    return this.cableNeutralSettingOptions !== undefined && this.cableNeutralSettingOptions.showReducedNeutralSizeSettings;
  }

  onUpdateReducedNeutral(): void {
    console.log("Entered the \"onUpdateReducedNeutral\" function");

    console.log("Called the \"setReducedNeutral\" action");
    this.store.dispatch(setReducedNeutral({ reducedNeutral: this.cableNeutralSetting!.reducedNeutral }));
  }

  onUpdateReducedNeutralSizeId(): void {
    console.log("Entered the \"onUpdateReducedNeutralSizeId\" function");

    console.log("Called the \"setReducedNeutralSizeId\" action");
    this.store.dispatch(setReducedNeutralSizeId({ reducedNeutralSizeId: this.cableNeutralSetting!.reducedNeutralSizeId! }));
  }
}