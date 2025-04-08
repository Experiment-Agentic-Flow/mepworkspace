import { Directive, ElementRef, OnInit, OnChanges, input, inject } from '@angular/core';
import { LaborDecimalConversion } from '@hcworkspace/shared/utilities/labor';

@Directive({
  selector: '[mepLaborCustomTooltip]'
})
export class MEPLaborCustomTooltipDirective implements OnInit, OnChanges {
  private element = inject(ElementRef);
  private laborDecimalConversion = inject(LaborDecimalConversion);

  readonly laborValue = input<string>(undefined);
  readonly laborUnitPath = input<string>(undefined);
  readonly rowData = input<any>(undefined);

  ngOnInit() {
    this.updateTooltip();
  }

  ngOnChanges() {
    this.updateTooltip();
  }

  private updateTooltip() {
    if (this.laborValue() == null) return;

    const laborValue = parseFloat(this.laborValue());
    if (laborValue == 0) {
      this.element.nativeElement.setAttribute('title', laborValue.toFixed(3));
      return;
    }

    let laborUnit;
    // try to extract data from rowData
    if (this.laborUnitPath() && this.rowData()) {
      laborUnit = this.getValueFromPath(this.rowData(), this.laborUnitPath());
    }
    if (!laborUnit) {
      this.element.nativeElement.setAttribute('title', laborValue.toFixed(3));
      return;
    }

    const tooltipText = this.laborDecimalConversion.getLaborCustomToolTip(laborValue, laborUnit);
    this.element.nativeElement.setAttribute('title', tooltipText);
  }

  // Helper method to get a value from a nested object path (e.g., "itemProps.laborQuantity")
  private getValueFromPath(rowDataObject: any, path: string): any {
    return path.split('.').reduce((obj, splitPathPart) => {
      return obj ? obj[splitPathPart] : null;
    }, rowDataObject);
  }
}