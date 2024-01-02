import { Component, Input, SecurityContext } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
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

    constructor(private sanitizer: DomSanitizer) { }

    hasColor(tooltipItem: TooltipItem) {
        return tooltipItem.header == 'Service Color' && tooltipItem.value != '';
    }

    getHtmlContent(tooltipItem: TooltipItem): SafeHtml {
        const hasEmptyValue = tooltipItem.value === null || tooltipItem.value === '';
        const hasEmptyOrUndefined = hasEmptyValue || tooltipItem.value === undefined;
        if (hasEmptyOrUndefined) {
            const emptyString = ''; 
            const sanitizedEmptyString = this.sanitizer.sanitize(SecurityContext.HTML, emptyString);
            return this.sanitizer.bypassSecurityTrustHtml(sanitizedEmptyString);
        }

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
            const sanitizedSize = this.sanitizer.sanitize(SecurityContext.HTML, newSize);
            return this.sanitizer.bypassSecurityTrustHtml(sanitizedSize);
        }
        else if (this.hasColor(tooltipItem)) {
            var content = '<div style="background-color:' + tooltipItem.value + '; height: 15px; width: 15px;"></div>';
            const sanitizedContent = this.sanitizer.sanitize(SecurityContext.HTML, content);
            return this.sanitizer.bypassSecurityTrustHtml(sanitizedContent);
        }
        else {
            var content = '<span>' + tooltipItem.value + '</span>';
            const sanitizedContent = this.sanitizer.sanitize(SecurityContext.HTML, content);
            return this.sanitizer.bypassSecurityTrustHtml(sanitizedContent);

        }

    }

    getValue(tooltipItem: TooltipItem) {
        if (tooltipItem.header == 'Service Color' && tooltipItem.value != '') {
            return '';
        }

        return tooltipItem.value;
    }
}
