import { Component, Input } from '@angular/core';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';

@Component({
  selector: 'mep-hvac-takeoff-dimensions',
  templateUrl: './hvac-takeoff-dimensions.component.html',
  styleUrls: ['./hvac-takeoff-dimensions.component.scss'],
})
export class HvacTakeoffDimensionsComponent {
  @Input() isRequired = false;

  constructor( ) { 
  }

  numericOnly(event: KeyboardEvent) {
    const allowed = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '.', ','];
    if (!allowed.includes(event.key)) {
      event.preventDefault();
    }
  }

  public formatPrice() {
    // const priceString: string = (this.price.value || '').replace(/,/g, '');
    // let value = Number.parseFloat(priceString);
    // if (isNaN(value)) {
    //   value = null;
    // }
    // if (value >= 0) {
    //   this.price.setValue(value);

    //   if (!this.price.errors) {
    //     this.price.setValue(this.decimalPipe.transform(value, '1.2-2'));
    //   }
    // }
  }
}
