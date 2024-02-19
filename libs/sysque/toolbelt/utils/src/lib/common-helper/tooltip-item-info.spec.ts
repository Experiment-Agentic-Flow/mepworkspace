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
          bendType: '',
          specId: "",
          defaultFor: "",
          position: "",
          borderColor: ""
        };
    
        const result: TooltipItem[] = tooltipItemInfo.getTooltipItemInfo(item);
    
        expect(result.length).toBeGreaterThan(0);
      });

});