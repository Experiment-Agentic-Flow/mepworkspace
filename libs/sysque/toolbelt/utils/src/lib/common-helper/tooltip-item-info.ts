import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";
import { TooltipItem } from "libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item";

export class TooltipItemInfo{
    tooltipItems: TooltipItem[] = [];
    
    getTooltipItemInfo(fittingItem: Item): TooltipItem[] {
        this.tooltipItems = [
          { header: 'FittingType', value: fittingItem.fittingType, valueAsArray: [] },
          { header: 'Angle', value: fittingItem.angle, valueAsArray: [] },
          { header: 'Connectors', value: fittingItem.connectors, valueAsArray: [] },
          { header: 'Position', value: fittingItem.displayPosition, valueAsArray: [] },
          { header: 'Manufacturer', value: fittingItem.manufacturer, valueAsArray: [] },
          { header: 'Sizes', value: fittingItem.sizeRange, valueAsArray: [] },
          { header: 'Shape', value: fittingItem.shape, valueAsArray: [] },
          { header: 'Length', value: fittingItem.lengthTooltip, valueAsArray: [] },
          { header: 'Service Type', value: fittingItem.serviceType, valueAsArray: [] },
          { header: 'Service Color', value: fittingItem.serviceColor, valueAsArray: [] },
          { header: 'Lead Length', value: fittingItem.leadLength, valueAsArray: [] },
          { header: 'Bend Radius', value: fittingItem.bendRadius, valueAsArray: [] },
        ];
    
        return (this.tooltipItems = this.tooltipItems.filter(
          (x) => x.value !== '' && x.value !== null && x.value !== undefined
        ));
      }
}