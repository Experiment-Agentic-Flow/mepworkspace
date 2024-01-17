import { Component, Input, ViewChild, Inject } from '@angular/core';
import { DxScrollViewComponent } from 'devextreme-angular';
import { TooltipItem } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item';
import { SYSQUE_TOOLTIP_FACADE_TOKEN, ISysqueTooltipFacade } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/sysque-tooltip-facade-interface';

@Component({
  selector: 'sysque-tooltip',
  templateUrl: './sysque-tooltip.component.html',
  styleUrls: ['./sysque-tooltip.component.scss'],
})

export class SysqueTooltipComponent {
  @ViewChild(DxScrollViewComponent, { static: false }) scrollView: DxScrollViewComponent;
  @Input() tooltipItems: TooltipItem[];
  @Input() fittingName: string;
  @Input() target: string;
  @Input() hide: boolean;

  constructor(@Inject(SYSQUE_TOOLTIP_FACADE_TOKEN) private tooltipFacade: ISysqueTooltipFacade) { }

  ngOnInit(): void {
    this.tooltipFacade.getLocalStorageUpdate().subscribe((data) => {
      if (data === 'tooltipenter') {
        this.scrollView.instance.scrollTo(0);
      }
    });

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
