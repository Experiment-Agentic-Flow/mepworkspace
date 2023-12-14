import { Component, Input } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { TooltipItem } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';

@Component({
    selector: 'sysque-tooltip',
    templateUrl: './sysque-tooltip.component.html',
    styleUrls: ['./sysque-tooltip.component.scss'],
})

export class SysqueTooltipComponent {
    @Input() tooltipItems: TooltipItem[];
    @Input() fittingName: string;
    @Input() target: string;

    constructor(private sanitizer: DomSanitizer) { }

    hasColor(tooltipItem: TooltipItem) {
        return tooltipItem.header == 'Service Color' && tooltipItem.value != '';
    }

    hasValue(tooltipItem: TooltipItem) {
        const hasEmptyValue = tooltipItem.value === null || tooltipItem.value === '';
        const hasEmptyOrUndefined = hasEmptyValue || tooltipItem.value === undefined;
        if (hasEmptyOrUndefined) {
            return this.sanitizer.bypassSecurityTrustHtml('');
        }
    }

    getHtmlContent(tooltipItem: TooltipItem): SafeHtml {
        this.hasValue(tooltipItem);

        const isSizesHeader = tooltipItem.header === 'Sizes';
        const isLeadLengthHeader = tooltipItem.header === 'Lead Length';
        const isBendRadiusHeader = tooltipItem.header === 'Bend Radius';
        const hasNonEmptyValue = tooltipItem.value !== null && tooltipItem.value !== '';
        const isSizeRelatedHeader = isSizesHeader || isLeadLengthHeader || isBendRadiusHeader;

        if (isSizeRelatedHeader && hasNonEmptyValue) {
            var sizeArray = tooltipItem.value.split(',');
            var newSize = '';
            sizeArray.forEach(element => {
                if (element.endsWith('*'))
                    newSize += '<span style="color: darkgray">' + element + '</span>,' + '\t';
                else
                    newSize += '<span>' + element + '</span>,' + '\t';
            });
            newSize = newSize.slice(0, -2);
            return this.sanitizer.bypassSecurityTrustHtml(newSize);
        }
        else if (this.hasColor(tooltipItem)) {
            var content = '<div style="background-color:' + tooltipItem.value + '; height: 15px; width: 15px;"></div>';
            return this.sanitizer.bypassSecurityTrustHtml(content);
        }
        else return this.sanitizer.bypassSecurityTrustHtml('<span>' + tooltipItem.value + '</span>');
    }

    getValue(tooltipItem: TooltipItem) {
        if (tooltipItem.header == 'Service Color' && tooltipItem.value != '') {
            return '';
        }

        return tooltipItem.value;
    }
}