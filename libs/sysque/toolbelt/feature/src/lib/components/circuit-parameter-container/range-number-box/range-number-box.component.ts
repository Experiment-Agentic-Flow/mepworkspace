import { Component } from '@angular/core';

@Component({
  selector: 'sysque-range-number-box',
  templateUrl: './range-number-box.component.html',
  styleUrls: ['./range-number-box.component.scss'],
})
export class RangeNumberBoxComponent {
  rangeValue: number = 0;


  rangeDownClick = {
    icon: 'chevrondown',
    stylingMode: 'text',
    onClick: () => {
      --this.rangeValue < 1?this.rangeValue:--this.rangeValue      
    },
  };

  rangeUpClick = {
    icon: 'chevronup',
    stylingMode: 'text',
    onClick: () => {
      ++this.rangeValue;
    },
  };
}
