import { BehaviorSubject } from 'rxjs';
import { CategoryScopeFacade } from './category-scope-facade';
import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";
import { TooltipItem } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item';

describe('CategoryScopeFacade', () => {
  let facade: CategoryScopeFacade;
  let localStorageServiceMock: any;
  let backendServiceMock: any;

  beforeEach(() => {
    localStorageServiceMock = {
      localStorageUpdate$: new BehaviorSubject<string>('test'),
    };
    backendServiceMock = {
      downloadFitting: jest.fn()
    }
    facade = new CategoryScopeFacade(localStorageServiceMock, backendServiceMock);
  });

  it('should return the localStorageUpdate$ BehaviorSubject', () => {
    const result = facade.getLocalStorageUpdate();
    expect(result).toBe(localStorageServiceMock.localStorageUpdate$);
  });

  it('should update the menu items', () => {
    const item: Item = {
      description: 'Allied EG Galv Steel EMT Electrical Metallic Tubing PExPE',
      id: '2474706480158611',
      isDefault: false,
      displayPosition: '1',
      image: '',
      fittingType: "FieldFabConduit",
      isEditViewSettings: false,
      isEnabled: false,
      isSysQueConnectOn: false,
      itemType: 'ElectricalTypeItems',
      name: "Allied EG Galv Steel EMT Electrical Metallic Tubing PExPE",
      shape: "FieldFabConduit",
      tooltipItems: [],
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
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
      isHanger: '',
      offSetType: '',
      bendType: ''
    }
    const result = facade.menuItemsUpdate(item, 'Conduit');
    expect(result).toEqual(expect.arrayContaining([
      expect.objectContaining({ text: 'Copy' }),
      expect.objectContaining({ text: 'Duplicate' }),
      expect.objectContaining({ text: 'Edit' }),
      expect.objectContaining({ text: 'Delete' }),
      expect.objectContaining({ text: 'Download latest fitting' })
    ]));
  });

  it('should call backendService.downloadFitting with the correct item when downloadFitting is called', () => {
    const itemId: string = '';

    facade.downloadFitting(itemId);

    expect(backendServiceMock.downloadFitting).toHaveBeenCalledWith(itemId);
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

    const result: TooltipItem[] = facade.getTooltipItemInfo(item);

    expect(backendServiceMock.getTooltipItemInfo).toHaveBeenCalledWith(item);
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