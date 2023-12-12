import { Component, Input } from '@angular/core';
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
}