import { Component, EventEmitter, Input, Output } from '@angular/core';

class TooltipItem {
    header: string;
    value: string;
}

@Component({
    selector: 'sysque-tooltip',
    templateUrl: './sysque-tooltip.component.html',
    styleUrls: ['./sysque-tooltip.component.scss'],
})

export class SysqueTooltipComponent {
    tooltipList: string;
    tooltipItems: TooltipItem[];

    getTooltipType() {

        return this.tooltipList;
    }

    ngOnInit() {
        this.tooltipItems = [
            { header: 'FiitingTYpe', value: 'FittingType' },
            { header: 'Angle', value: 'Angle' },
            { header: 'Connectors', value: 'Connectors' },
            { header: 'Position', value: 'Position' },
            { header: 'Manufacturer', value: 'Manufacturer' },
            { header: 'Sizes', value: 'Sizes' },
            { header: 'Service Color', value: 'Service Color' },
            { header: 'Shape', value: 'Shape' },
            { header: 'Length', value: 'Length' },
            { header: 'Service Type', value: 'Service Type' },
            { header: 'Lead Length', value: 'Lead Length' },
            { header: 'Bend Radius', value: 'Bend Radius' }
        ];
    }
}