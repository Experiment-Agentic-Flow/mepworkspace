import { TooltipItem } from "libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item";
import { TooltipItemInfo } from "./tooltip-item-info";
import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";

describe('TooltipItemInfo', () => {
    let tooltipItemInfo: TooltipItemInfo;
  
    beforeEach(() => {
      tooltipItemInfo = new TooltipItemInfo();
    });

    it('should get tooltip item info', () => {
        const item: Item = {
          description: '',
          id: '',
          isDefault: false,
          displayPosition: 'Position',
          image: '',
          isEnabled: false,
          tooltipItems: [],
          name: '',
          fittingType: 'Fitting type',
          connectors: 'Connectors',
          shape: 'Shape',
          lengthTooltip: 'Length',
          manufacturer: 'Manufacturer',
          sizeRange: 'Size range',
          serviceType: 'Service type',
          serviceColor: 'Service color',
          bendRadius: 'Bend radius',
          leadLength: 'Lead length',
          angle: 'Angle',
          category: '',
          unit: '',
          spacing: '',
          distFromFittings: '',
          distFromCouplings: '',
          distFromBeam: '',
          diameter: '',
          depth: '',
          width: '',
          errorRodLength: '',
          errorHangerColor: '',
          rodDiameter: '',
          noOverride: false,
          itemType: '',
          isEditViewSettings: false,
          isHanger: '',
          isSysQueConnectOn: false,
          offSetType: '',
          bendType: ''
        };
    
        const result: TooltipItem[] = tooltipItemInfo.getTooltipItemInfo(item);
    
        expect(result).toEqual(expect.arrayContaining([
          expect.objectContaining({ header: 'FittingType', value: 'Fitting type' }),
          expect.objectContaining({ header: 'Angle', value: 'Angle' }),
          expect.objectContaining({ header: 'Connectors', value: 'Connectors' }),
          expect.objectContaining({ header: 'Position', value: 'Position' }),
          expect.objectContaining({ header: 'Manufacturer', value: 'Manufacturer' }),
          expect.objectContaining({ header: 'Sizes', value: 'Size range' }),
          expect.objectContaining({ header: 'Shape', value: 'Shape' }),
          expect.objectContaining({ header: 'Length', value: 'Length' }),
          expect.objectContaining({ header: 'Service Type', value: 'Service type' }),
          expect.objectContaining({ header: 'Service Color', value: 'Service color' }),
          expect.objectContaining({ header: 'Lead Length', value: 'Lead length' }),
          expect.objectContaining({ header: 'Bend Radius', value: 'Bend radius' })
        ]));
      });

});