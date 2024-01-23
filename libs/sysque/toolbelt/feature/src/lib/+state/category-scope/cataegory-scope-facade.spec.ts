import { BehaviorSubject } from 'rxjs';
import { CategoryScopeFacade } from './category-scope-facade';

describe('CategoryScopeFacade', () => {
  let facade: CategoryScopeFacade;
  let localStorageServiceMock: any;

  beforeEach(() => {
    localStorageServiceMock = {
      localStorageUpdate$: new BehaviorSubject<string>('test'),
    };
    facade = new CategoryScopeFacade(localStorageServiceMock);
  });

  it('should return the localStorageUpdate$ BehaviorSubject', () => {
    const result = facade.getLocalStorageUpdate();
    expect(result).toBe(localStorageServiceMock.localStorageUpdate$);
  });

  it('should update the menu items', () => {
    const item = {
      description: 'Allied EG Galv Steel EMT Electrical Metallic Tubing PExPE',
      id: '2474706480158611',
      isDefault: false,
      displayPosition: 1,
      image: '',
      fittingType: "FieldFabConduit",
      isEditViewSettings: false,
      isEnabled: false,
      isSysQueConnectOn: false,
      itemType: 'ElectricalTypeItems',
      name: "Allied EG Galv Steel EMT Electrical Metallic Tubing PExPE",
      shape: "FieldFabConduit"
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
});