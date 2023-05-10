import { Component } from '@angular/core';

@Component({
  selector: 'mep-takeoff-manager-overview',
  templateUrl: './takeoff-manager-overview.component.html',
  styleUrls: ['./takeoff-manager-overview.component.scss'],
})
export class TakeoffManagerOverviewComponent {

  isAddTakeoffItemSliderOpened = false;

  constructor() {}

  onAddTakeoffButtonClicked(){
    this.isAddTakeoffItemSliderOpened = true;
    console.log("on add click", this.isAddTakeoffItemSliderOpened);

  }
}
