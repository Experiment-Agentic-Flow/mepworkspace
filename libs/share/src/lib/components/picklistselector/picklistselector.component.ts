import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { PickListSetupViewModel } from '@hcworkspace/persist';

@Component({
  selector: 'mep-picklistselector',
  templateUrl: './picklistselector.component.html',
  styleUrls: ['./picklistselector.component.scss']
})
export class PicklistselectorComponent implements OnInit {

  @Input() picklistColor: string;
  @Input() picklistsForEstimate: PickListSetupViewModel[];
  @Output() selectedColor: EventEmitter<string>  = new EventEmitter();
  public colors : string[];

  isPopupVisible = false;

  constructor() { 

  }

  ngOnInit() {
    const picklistColorVar = this.picklistColor;
    const picklistsForEstimateVar = this.picklistsForEstimate;
    this.colors = new Array<string>();
     this.colors.push('../assets/images/navy.svg');//red 
     this.colors.push('../assets/images/olive.svg');//red 
    //this.colors.push('#ff0000');//red 
    //this.colors.push('#0000ff');//blue 
  }

  showPalette() {
    this.isPopupVisible = true;
  }

  showIcon(color: string) {
    if (color === this.picklistColor)
      return true;
    else return false;
  }

  setColor(color: string) {
    this.picklistColor = color;
    this.isPopupVisible = false;
    this.selectedColor.emit(color);
  }
}
