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
    tooltipItems: TooltipItem[];
    @Input() tooltipId: string;
    @Input() fittingName: string;

    ngOnInit() {
        this.fittingName = 'FittingNameInfo';
        this.tooltipItems = [
            { header: 'FittingType', value: 'FittingTypeVal' },
            { header: 'Angle', value: 'AngleVal' },
            { header: 'Connectors', value: 'ConnectorsVal' },
            { header: 'Position', value: 'PositionVal' },
            { header: 'Manufacturer', value: 'ManufacturerVal' },
            { header: 'Sizes', value: 'SizesVal' },
            { header: 'Service Color', value: 'Service ColorVal' },
            { header: 'Shape', value: 'ShapeVal' },
            { header: 'Length', value: 'LengthVal' },
            { header: 'Service Type', value: 'Service TypeVal' },
            { header: 'Lead Length', value: 'Lead LengthVal' },
            { header: 'Bend Radius', value: 'Bend RadiusVal' }
        ];
    }
}