import { Directive, ElementRef, OnInit, OnChanges, input, inject } from '@angular/core';
import { ValueToTimeConverter } from '../services/value-to-time-converter';

@Directive({
  selector: '[mepTimeFormattedTooltip]',
  standalone: false,
})
export class MEPTimeFormattedTooltipDirective implements OnInit, OnChanges {
  private PROPERTY_NOT_FOUND = 'Property not found';
  private element = inject(ElementRef);
  private valueToTimeConverter = inject(ValueToTimeConverter);

  readonly cellValue = input<string>(undefined);
  readonly unitPropertyPath = input<string>(undefined);
  readonly gridRowData = input<any>(undefined);
  readonly useUnit = input<boolean>(true);

  ngOnInit() {
    this.updateTooltip();
  }

  ngOnChanges() {
    this.updateTooltip();
  }

  private updateTooltip() {
    if (this.cellValue() == null) return;
    const value = parseFloat(this.cellValue());
    if (this.useUnit() && (value == 0 || !this.unitPropertyPath() || !this.gridRowData())) {
      this.element.nativeElement.setAttribute('title', value.toFixed(3));
      return;
    }

    let unit;
    // try to extract data from rowData
    if (this.unitPropertyPath() && this.gridRowData()) {
      unit = this.getValueFromPropertyPath(this.gridRowData(), this.unitPropertyPath());
    }
    if (unit === this.PROPERTY_NOT_FOUND) {
      this.element.nativeElement.setAttribute('title', value.toFixed(3));
      return;
    }

    const tooltipText = this.valueToTimeConverter.formatValueToHoursAndMinutes(
      value,
      unit ?? 1,
      this.useUnit()
    );
    this.element.nativeElement.setAttribute('title', tooltipText);
  }

  // Helper method to get a value from a nested object path (e.g., "itemProps.laborQuantity")
  private getValueFromPropertyPath(rowDataObject: any, path: string): any {
    return path.split('.').reduce((obj, splitPathPart) => {
      return obj && obj.hasOwnProperty(splitPathPart) ? obj[splitPathPart] : this.PROPERTY_NOT_FOUND;
    }, rowDataObject);
  }
}
