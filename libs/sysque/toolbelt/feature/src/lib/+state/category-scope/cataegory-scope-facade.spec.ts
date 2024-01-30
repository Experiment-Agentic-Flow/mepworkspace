import { BehaviorSubject } from 'rxjs';
import { CategoryScopeFacade } from './category-scope-facade';
import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";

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
    const item: Item = {
      description: 'test description',
      id: '12314',
      isDefault: false,
      displayPosition: '',
      image: '',
      isEnabled: false,
      tooltipItems: [],
      name: '',
      fittingType: '',
      connectors: '',
      shape: '',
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
      itemType: '',
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offSetType: '',
      bendType: ''
    };

    facade.downloadFitting(item);

    expect(backendServiceMock.downloadFitting).toHaveBeenCalledWith(item);
  });
});