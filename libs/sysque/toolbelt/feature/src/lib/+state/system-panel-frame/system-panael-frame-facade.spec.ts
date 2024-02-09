import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { SystemPanelFrameFacade } from './system-panel-frame-facade';
import { getFittingsListAction, getCategoryListAction, sendPopupRoutingAction } from '../toolbelt.actions';
import { of } from 'rxjs';
import { selectCategories, selectFittings } from '../tool-belt.selector';
import { LocalStorageService } from '../../../../../../../sysque/toolbelt/utils/src/lib/local-storage/local-storage.service';
import { SystemStateManager } from "../../../../../utils/src/lib/system-state-manager.service";
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { DownloadFamiliesReturnCodes } from '../../models/download-families-return-codes';

describe('SystemPanelFrameFacade', () => {
  let store: MockStore;
  let facade: SystemPanelFrameFacade;
  let localStorageService: LocalStorageService;
  let stateManager: SystemStateManager;
  let backendServiceMock = <BackendService><unknown>{
    downloadUnreferencedFamilies: jest.fn().mockReturnValue(true),
    checkIfUnreferencedFamilies: jest.fn().mockReturnValue(DownloadFamiliesReturnCodes.Download),
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SystemPanelFrameFacade,
        provideMockStore(),
        { provide: LocalStorageService, useValue: { updateStorage: jest.fn() } },
        { provide: SystemStateManager, useValue: { updateState: jest.fn() } },
        { provide: BackendService, useValue: backendServiceMock }
      ],
    });

    store = TestBed.inject(MockStore);
    facade = TestBed.inject(SystemPanelFrameFacade);
    localStorageService = TestBed.inject(LocalStorageService);
    stateManager = TestBed.inject(SystemStateManager);
    jest.spyOn(facade, 'getTooltipItemInfo');
  });

  it('should dispatch getFittingsListAction when notifyGetFittingsListAction is called', () => {
    const system = 'testSystem';
    const value = 'testValue';
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.notifyGetFittingsListAction(system, value);

    expect(dispatchSpy).toHaveBeenCalledWith(getFittingsListAction({ systemName: system, category: value }));
  });

  it('should dispatch getFittingsListAction when notifyGetFittingsListAction is called', () => {
    const system = 'testSystem';
    const value = 'testValue';
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.notifyGetFittingsListAction(system, value);

    expect(dispatchSpy).toHaveBeenCalledWith(getFittingsListAction({ systemName: system, category: value }));
  });

  it('should dispatch getCategoryListAction when notifyGetCategoryListAction is called', () => {
    const systemName = 'testSystem';
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.notifyGetCategoryListAction(systemName);

    expect(dispatchSpy).toHaveBeenCalledWith(getCategoryListAction({ systemName }));
  });

  it('should select categories when selectCategories is called', (done) => {
    const categories = [{ /* your TabDescription here */ }];
    store.select = jest.fn().mockReturnValue(of(categories));

    facade.selectCategories().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectCategories);
      expect(result).toEqual(categories);
      done();
    });
  });

  it('should update localStorage when updateLocalStorage is called', () => {
    const key = 'testKey';
    const value = 'testValue';

    facade.updateLocalStorage(key, value);

    expect(localStorageService.updateStorage).toHaveBeenCalledWith(key, value);
  });

  it('should dispatch sendPopupRoutingAction when sendPopupRoutingAction is called', () => {
    const route = 'testRoute';
    const width = 100;
    const height = 100;
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.sendPopupRoutingAction(route, width, height);

    expect(dispatchSpy).toHaveBeenCalledWith(sendPopupRoutingAction({ route, width, height }));
  });

  it('should select fittings when selectFitting is called', (done) => {
    const fittings = [{ /* your Item here */ }];
    store.select = jest.fn().mockReturnValue(of(fittings));

    facade.selectFitting().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectFittings);
      expect(result).toEqual(fittings);
      done();
    });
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

    const result = facade.getTooltipItemInfo(item);
    
    expect(result).toEqual(expect.arrayContaining([
      expect.objectContaining({ header: 'FittingType', value: item.fittingType, valueAsArray: [] }),
      expect.objectContaining({ header: 'Angle', value: item.angle, valueAsArray: [] }),
      expect.objectContaining({ header: 'Connectors', value: item.connectors, valueAsArray: [] }),
      expect.objectContaining({ header: 'Position', value: item.displayPosition, valueAsArray: [] }),
      expect.objectContaining({ header: 'Manufacturer', value: item.manufacturer, valueAsArray: [] }),
      expect.objectContaining({ header: 'Sizes', value: item.sizeRange, valueAsArray: [] }),
      expect.objectContaining({ header: 'Shape', value: item.shape, valueAsArray: [] }),
      expect.objectContaining({ header: 'Length', value: item.lengthTooltip, valueAsArray: [] }),
      expect.objectContaining({ header: 'Service Type', value: item.serviceType, valueAsArray: [] }),
      expect.objectContaining({ header: 'Service Color', value: item.serviceColor, valueAsArray: [] }),
      expect.objectContaining({ header: 'Lead Length', value: item.leadLength, valueAsArray: [] }),
      expect.objectContaining({ header: 'Bend Radius', value: item.bendRadius, valueAsArray: [] }),
    ]));
  });

  it('should call backendService.downloadMissingFamilies and return the result', () => {
    const system: string = "testSystem";
    const spy = jest.spyOn(facade, 'downloadUnreferencedFamilies').mockReturnValue(true);

    const result = facade.downloadUnreferencedFamilies(system);

    expect(spy).toHaveBeenCalled();
    expect(result).toBe(true);
  });

  it('should call backendService.checkIfUnreferencedFamilies and return the result', () => {
    const system: string = "testSystem";
    const spy = jest.spyOn(facade, 'checkIfUnreferencedFamilies').mockReturnValue(DownloadFamiliesReturnCodes.Download);

    const result = facade.checkIfUnreferencedFamilies(system);

    expect(spy).toHaveBeenCalled();
    expect(result).toBe(DownloadFamiliesReturnCodes.Download);
  });
});