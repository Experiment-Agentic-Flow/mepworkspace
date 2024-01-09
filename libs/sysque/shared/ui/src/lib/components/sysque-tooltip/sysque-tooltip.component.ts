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
        this.tooltipItems?.forEach((item) => {
            const isSizesHeader = item.header === 'Sizes';
            const isLeadLengthHeader = item.header === 'Lead Length';
            const isBendRadiusHeader = item.header === 'Bend Radius';
            const isSizeRelatedHeader = isSizesHeader || isLeadLengthHeader || isBendRadiusHeader;
            if(isSizeRelatedHeader && item.value){
                item.valueAsArray = (item.value ).split(',');
            }
          });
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
          return { templateName: 'color', data: tooltipItem.value};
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
    
      slice(d: string) {
        //return  d.length> 3 ? (d as string)?.slice(0, -2) : d;
        return d+ ','+ '\t';
      }
    }

    // getHtmlContent(tooltipItem: TooltipItem): SafeHtml {
    //     const hasEmptyValue = tooltipItem.value === null || tooltipItem.value === '';
    //     const hasEmptyOrUndefined = hasEmptyValue || tooltipItem.value === undefined;
    //     if (hasEmptyOrUndefined) {
    //         const emptyString = ''; 
    //         // const sanitizedEmptyString = this.sanitizer.sanitize(SecurityContext.HTML, emptyString);
    //         // return this.sanitizer.bypassSecurityTrustHtml(sanitizedEmptyString);
    //         return this.sanitizer.bypassSecurityTrustHtml(emptyString);
    //     }

    //     const isSizesHeader = tooltipItem.header === 'Sizes';
    //     const isLeadLengthHeader = tooltipItem.header === 'Lead Length';
    //     const isBendRadiusHeader = tooltipItem.header === 'Bend Radius';
    //     const hasNonEmptyValue = tooltipItem.value !== null && tooltipItem.value !== '';
    //     const isSizeRelatedHeader = isSizesHeader || isLeadLengthHeader || isBendRadiusHeader;

    //     if (isSizeRelatedHeader && hasNonEmptyValue) {
    //         var sizeArray = tooltipItem.value.split(',');
    //         var newSize = '';
    //         sizeArray.forEach(element => {
    //             if (element.endsWith('*'))
    //                 newSize += '<span style="color: darkgray">' + element + '</span>,' + '\t';
    //             else
    //                 newSize += '<span>' + element + '</span>,' + '\t';
    //         });

    //         newSize = newSize.slice(0, -2);
    //         // const sanitizedSize = this.sanitizer.sanitize(SecurityContext.HTML, newSize);
    //         // return this.sanitizer.bypassSecurityTrustHtml(sanitizedSize);
    //         return this.sanitizer.bypassSecurityTrustHtml(newSize);
    //     }
    //     else if (this.hasColor(tooltipItem)) {
    //         var content = '<div style="background-color:' + tooltipItem.value + '; height: 15px; width: 15px;"></div>';
    //         // const sanitizedContent = this.sanitizer.sanitize(SecurityContext.HTML, content);
    //         // return this.sanitizer.bypassSecurityTrustHtml(sanitizedContent);
    //         return this.sanitizer.bypassSecurityTrustHtml(content);
    //     }
    //     else {
    //         var content = '<span>' + tooltipItem.value + '</span>';
    //         // const sanitizedContent = this.sanitizer.sanitize(SecurityContext.HTML, content);
    //         // return this.sanitizer.bypassSecurityTrustHtml(sanitizedContent);
    //         return this.sanitizer.bypassSecurityTrustHtml(content);
    //     }
    // }
//}
