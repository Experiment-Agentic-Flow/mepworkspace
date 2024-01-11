import { Component, Input } from '@angular/core';
import { TooltipItem } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item';

@Component({
  selector: 'sysque-tooltip',
  templateUrl: './sysque-tooltip.component.html',
  styleUrls: ['./sysque-tooltip.component.scss'],
})

export class SysqueTooltipComponent {
  @Input() tooltipItems: TooltipItem[];
  @Input() fittingName: string;
  @Input() target: string;
  @Input() hide: boolean;

  ngAfterViewInit(): void {
    const hasNonEmptyArray = this.tooltipItems !== null && this.tooltipItems !== undefined 
      && this.tooltipItems.length > 0;
    if (hasNonEmptyArray) {
      this.tooltipItems.forEach((item) => {
        const isSizesHeader = item.header === 'Sizes';
        const isLeadLengthHeader = item.header === 'Lead Length';
        const isBendRadiusHeader = item.header === 'Bend Radius';
        const isSizeRelatedHeader = isSizesHeader || isLeadLengthHeader || isBendRadiusHeader;
        if (isSizeRelatedHeader && item.value) {
          item.valueAsArray = (item.value).split(',');
        }
      });
    }
  }

  hasColor(tooltipItem: TooltipItem) {
    return tooltipItem.header == 'Service Color' && tooltipItem.value != '';
  }

  getHtmlContent(tooltipItem: TooltipItem): any {
    const isSizesHeader = tooltipItem.header === 'Sizes';
    const isLeadLengthHeader = tooltipItem.header === 'Lead Length';
    const isBendRadiusHeader = tooltipItem.header === 'Bend Radius';
    const hasNonEmptyValue = tooltipItem.value !== null && tooltipItem.value !== '';
    const isSizeRelatedHeader = isSizesHeader || isLeadLengthHeader || isBendRadiusHeader;
    if (isSizeRelatedHeader && hasNonEmptyValue) {
      return { templateName: 'size', data: tooltipItem.valueAsArray };
    }
    else if (this.hasColor(tooltipItem)) {
      return { templateName: 'color', data: tooltipItem.value };
    }
    else {
      return { templateName: 'default', data: [tooltipItem.value] };
    }
  }

  endsWith(d: string) {
    if (Array.isArray(d)) {
      return;
    }
    return d.includes('*');
  }

  slice(d: string, isLast: boolean) {
    if (isLast) {
      return d;
    }
    else {
      return d + ','
    }
  }
}