import { TestBed } from '@angular/core/testing';
import {
  ColumnFactory,
  ComponentSearchConfigFactory,
  TopazComponentSearchConfig,
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import {
  TOPAZ_COMPONENT_PROVIDER_KEY,
  TopazComponentProvider,
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TrimbleLibrarySearchAdapterFactory } from '@hcworkspace/shared/estimating/content-provider/trimble-library/data-access';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { TrimbleLibrarySearchConfig } from './trimble-library-search-config';
import { TrimbleLibrarySearchConfigFactory } from './trimble-library-search-config.factory';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { signal } from '@angular/core';

describe('TrimbleLibrarySearchConfigFactory', () => {
  let searchAdapterFactory: TrimbleLibrarySearchAdapterFactory;
  let componentSearchConfigFactory: ComponentSearchConfigFactory;
  let authenticateApi: AuthenticateApi;
  let estimatesApi: EstimatesApi;

  beforeEach(() => {
    const contentExplorerApi = MockService(TrimbleContentExplorerApi);
    searchAdapterFactory = MockService(TrimbleLibrarySearchAdapterFactory);
    componentSearchConfigFactory = MockService(ComponentSearchConfigFactory, {
      getSearchConfig: () => of({} as TopazComponentSearchConfig),
    });
    componentSearchConfigFactory.columnFactory = MockService(ColumnFactory, {
      getColumns: () => of([{ dataField: 'column-a', caption: '' }]),
    });
    
    authenticateApi = MockService(AuthenticateApi, {
      get userId() {
        return signal(null);
      },
    });

    estimatesApi = MockService(EstimatesApi, {
      get selectedEstimateId() {
        return signal(null);
      },
    });	

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        TrimbleLibrarySearchConfigFactory,
        { provide: TrimbleLibrarySearchAdapterFactory, useFactory: () => searchAdapterFactory },
        { provide: ComponentSearchConfigFactory, useValue: componentSearchConfigFactory },
        { provide: TrimbleContentExplorerApi, useValue: contentExplorerApi },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: EstimatesApi, useValue: estimatesApi },
      ],
    });
  });

  it('should be created', () => {
    const factory = TestBed.inject(TrimbleLibrarySearchConfigFactory);
    expect(factory).toBeTruthy();
  });

  it('should return configuration with the provider key', () => {
    let searchConfig: TrimbleLibrarySearchConfig;
    const subject = TestBed.inject(TrimbleLibrarySearchConfigFactory);
    subject
      .getSearchConfig(TopazComponentProvider.ElectricalNA, LaborUnits.TrimbleLabor)
      .subscribe((result) => (searchConfig = result));

    expect(searchConfig.providerKey).toEqual(TOPAZ_COMPONENT_PROVIDER_KEY);
  });

  it(`should return configuration with discovery search config translated provider name`, () => {
    const expectedProviderName = 'expectedTrimbleLibrary';
    jest
      .spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .mockReturnValue(of({ providerName: expectedProviderName } as TopazComponentSearchConfig));

    let searchConfig: TrimbleLibrarySearchConfig;
    const subject = TestBed.inject(TrimbleLibrarySearchConfigFactory);
    subject
      .getSearchConfig(TopazComponentProvider.ElectricalNA, LaborUnits.TrimbleLabor)
      .subscribe((result) => (searchConfig = result));

    expect(searchConfig.providerName).toEqual(expectedProviderName);
  });

  it(`should return configuration with search adapter based on componentSearchConfig adapter`, () => {
    const expectedAdapter = {};
    jest
      .spyOn(componentSearchConfigFactory, 'getSearchConfig')
      .mockReturnValue(of({ searchAdapter: expectedAdapter } as TopazComponentSearchConfig));

    jest.spyOn(searchAdapterFactory, 'createTrimbleLibrarySearchAdapter');

    let searchConfig: TrimbleLibrarySearchConfig;
    const subject = TestBed.inject(TrimbleLibrarySearchConfigFactory);
    subject
      .getSearchConfig(TopazComponentProvider.ElectricalNA, LaborUnits.TrimbleLabor)
      .subscribe((result) => (searchConfig = result));

    expect(searchAdapterFactory.createTrimbleLibrarySearchAdapter).toHaveBeenNthCalledWith(1, expectedAdapter);
  });

  it(`should return configuration with columns from componentSearchConfig`, () => {
    const expectedColumns = [{ dataField: 'column-a', caption: '' }];
    jest.spyOn(componentSearchConfigFactory.columnFactory, 'getColumns').mockReturnValue(of(expectedColumns));

    let searchConfig: TrimbleLibrarySearchConfig;
    const subject = TestBed.inject(TrimbleLibrarySearchConfigFactory);
    subject
      .getSearchConfig(TopazComponentProvider.ElectricalNA, LaborUnits.TrimbleLabor)
      .subscribe((result) => (searchConfig = result));

    expect(searchConfig.columns).toEqual(expectedColumns);
  });

  ['$', '£'].forEach((currencySymbol) => {
    it('should return configuration with currency symbol from componentSearchConfig', () => {
      jest
        .spyOn(componentSearchConfigFactory, 'getSearchConfig')
        .mockReturnValue(of({ currencySymbol } as TopazComponentSearchConfig));

      let searchConfig: TrimbleLibrarySearchConfig;
      const subject = TestBed.inject(TrimbleLibrarySearchConfigFactory);
      subject
        .getSearchConfig(TopazComponentProvider.ElectricalNA, LaborUnits.TrimbleLabor)
        .subscribe((result) => (searchConfig = result));

      expect(searchConfig.currencySymbol).toEqual(currencySymbol);
    });
  });

  describe('stateStoring', () => {
    it('should have state storing configured', () => {
      let searchConfig: TrimbleLibrarySearchConfig;
      const subject = TestBed.inject(TrimbleLibrarySearchConfigFactory);
      subject
        .getSearchConfig(TopazComponentProvider.ElectricalNA, LaborUnits.TrimbleLabor)
        .subscribe((result) => (searchConfig = result));

      const gridOptions = searchConfig.components.resultsComponent.componentConfig.gridOptions;

      expect(gridOptions.stateStoring.enabled).toBeTruthy();
      expect(gridOptions.stateStoring.type).toEqual('custom');
      expect(gridOptions.stateStoring.customLoad).toBeDefined();
      expect(gridOptions.stateStoring.customSave).toBeDefined();
    });

    it('should load grid state from local storage', () => {
      jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('estimate_123'));
      jest.spyOn(authenticateApi, 'userId').mockImplementation(signal('user_123'));
      const _localStorage = Object.getPrototypeOf(localStorage);
      const spy = jest.spyOn(_localStorage, 'getItem');

      let searchConfig: TrimbleLibrarySearchConfig;
      const subject = TestBed.inject(TrimbleLibrarySearchConfigFactory);
      subject
      .getSearchConfig(TopazComponentProvider.ElectricalNA, LaborUnits.TrimbleLabor)
      .subscribe((result) => (searchConfig = result));

      const gridOptions = searchConfig.components.resultsComponent.componentConfig.gridOptions;
      
      gridOptions.stateStoring.customLoad();

      expect(spy).toHaveBeenCalledWith('library-content-search-grid-user-state-user_123-estimateId-estimate_123');
    });

    it('should call local storage for saving grid state with specific key and empty selected row keys', () => {
      jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('estimate_123'));
      jest.spyOn(authenticateApi, 'userId').mockImplementation(signal('user_123'));
      const _localStorage = Object.getPrototypeOf(localStorage);
      const spy = jest.spyOn(_localStorage, 'setItem');

      let searchConfig: TrimbleLibrarySearchConfig;
      const subject = TestBed.inject(TrimbleLibrarySearchConfigFactory);
      subject
      .getSearchConfig(TopazComponentProvider.ElectricalNA, LaborUnits.TrimbleLabor)
      .subscribe((result) => (searchConfig = result));
      
      const gridOptions = searchConfig.components.resultsComponent.componentConfig.gridOptions;
      
      const gridState = { columns: [{ dataField: 'column1' }], selectedRowKeys: ['row1', 'row2'] };
      gridOptions.stateStoring.customSave(gridState);

      expect(spy).toHaveBeenCalledWith(
        'library-content-search-grid-user-state-user_123-estimateId-estimate_123',
        JSON.stringify({ columns: [{ dataField: 'column1' }], selectedRowKeys: [] })
      );
    });
  });
});
