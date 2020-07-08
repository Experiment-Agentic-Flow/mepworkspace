import { TestBed } from '@angular/core/testing';
import { TicksheetService } from './ticksheet.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { GridColumn } from '@hcworkspace/content-data';
import { NxModule } from '@nrwl/nx';
import { StoreModule } from '@ngrx/store';
import { LogsFacade } from '@hcworkspace/logger';
import { take } from 'rxjs/operators';
import { PersistConfig, Discriminator, FlatSystemsView } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '../+state/license/license.facade';
import { of } from 'rxjs';
import { PersistConfigService } from '../config/services/persist-config.service';

describe('TicksheetService', () => {
  const config: PersistConfig = <any>{};

  const licenseFacadeStub = <any>{
    isCHLicenseFlag$: of(),
    isUkLicenseFlag$: of()
  }

  const logsFacade: LogsFacade = <any>{
    saveLog() { }
  }

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [TicksheetService,
        { provide: PersistConfigService, useFactory: () => config },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }]
    })
  );

  it('should be created', () => {
    const service: TicksheetService = TestBed.get(TicksheetService);
    expect(service).toBeTruthy();
  });

  it('should getColumns() that are specific for US content ', () => {
    const service: TicksheetService = TestBed.get(TicksheetService);

    const result = service.getColumns();
    expect(result).toBeTruthy();

    let columns: GridColumn[] = [];
    result.pipe(take(1)).subscribe(c => (columns = c));

    expect(columns).toBeDefined;
    expect(columns.length).toEqual(9);

    expect(columns[0].dataField).toEqual('fittingEntryID');
    expect(columns[0].caption).toEqual('Fitting Entry ID');
    expect(columns[0].visible).toBeFalsy;

    expect(columns[1].dataField).toEqual('base64Image');
    expect(columns[1].caption).toEqual('Image');
    expect(columns[1].visible).toBeTruthy;
    expect(columns[1].allowFiltering).toBeFalsy;
    expect(columns[1].allowSorting).toBeFalsy;
    expect(columns[1].width).toEqual(80);
    expect(columns[1].cellTemplate).toEqual('cellTemplate');

    expect(columns[2].dataField).toEqual('longDescription');
    expect(columns[2].caption).toEqual('Item Description');
    expect(columns[2].width).toEqual(250);

    expect(columns[3].dataField).toEqual('materialName');
    expect(columns[3].caption).toEqual('Material');
    expect(columns[3].width).toEqual(100);

    expect(columns[4].dataField).toEqual('installType');
    expect(columns[4].caption).toEqual('Install Method');
    expect(columns[4].width).toEqual(100);

    expect(columns[5].dataField).toEqual('productLine');
    expect(columns[5].caption).toEqual('Product Line');
    expect(columns[5].width).toEqual(160);

    expect(columns[6].dataField).toEqual('product');
    expect(columns[6].caption).toEqual('Item Type');
    expect(columns[6].width).toEqual(90);

    expect(columns[7].dataField).toEqual('manufacturerName');
    expect(columns[7].caption).toEqual('Manufacturer');
    expect(columns[7].width).toEqual(100);

    expect(columns[8].dataField).toEqual('fittingUnitsName');
    expect(columns[8].caption).toEqual('Units');
  });

  describe('getFlatSystems()', () => {
    it('should call getFlatSystems() and httpClient get with correct URL and UK discriminator.', () => {
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const service: TicksheetService = TestBed.get(TicksheetService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const estimateId: string = 'estimateId';
      const discriminator = Discriminator.UK;
      config.systemURI = 'https://systems';

      const result = service.getFlatSystems(estimateId);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.systemURI + '/listflattenedsystems/' + estimateId + '/' + discriminator);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/listflattenedsystems/' + estimateId + '/' + discriminator);
    });

    it('should call getFlatSystems() and httpClient get with correct URL and US discriminator.', () => {
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const service: TicksheetService = TestBed.get(TicksheetService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const estimateId: string = 'estimateId';
      const discriminator = Discriminator.US;
      config.systemURI = 'https://systems';

      const result = service.getFlatSystems(estimateId);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.systemURI + '/listflattenedsystems/' + estimateId + '/' + discriminator);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/listflattenedsystems/' + estimateId + '/' + discriminator);
    });

    it('should call getFlatSystems() and httpClient get with correct URL and CH discriminator.', () => {
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);

      const service: TicksheetService = TestBed.get(TicksheetService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const estimateId: string = 'estimateId';
      const discriminator = Discriminator.CH;
      config.systemURI = 'https://systems';

      const result = service.getFlatSystems(estimateId);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.systemURI + '/listflattenedsystems/' + estimateId + '/' + discriminator);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/listflattenedsystems/' + estimateId + '/' + discriminator);
    });

    it('should return an observable that emits the result for UK discriminator.', () => {
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const service: TicksheetService = TestBed.get(TicksheetService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const estimateId: string = 'estimateId';
      const discriminator = Discriminator.UK;
      config.systemURI = 'https://systems';

      let resultSystems: FlatSystemsView[];
      const result = service.getFlatSystems(estimateId);
      expect(result).toBeTruthy();
      result.subscribe(result => resultSystems = result);

      const testRequest = httpTestingController.expectOne(config.systemURI + '/listflattenedsystems/' + estimateId + '/' + discriminator);
      const expected: FlatSystemsView[] = [<any>{ id: '1234' }];
      testRequest.flush(expected);

      expect(resultSystems).toEqual(expected);
    });

    it('should return an observable that emits the result for US discriminator.', () => {
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const service: TicksheetService = TestBed.get(TicksheetService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const estimateId: string = 'estimateId';
      const discriminator = Discriminator.US;
      config.systemURI = 'https://systems';

      let resultSystems: FlatSystemsView[];
      const result = service.getFlatSystems(estimateId);
      expect(result).toBeTruthy();
      result.subscribe(result => resultSystems = result);

      const testRequest = httpTestingController.expectOne(config.systemURI + '/listflattenedsystems/' + estimateId + '/' + discriminator);
      const expected: FlatSystemsView[] = [<any>{ id: '1234' }];
      testRequest.flush(expected);

      expect(resultSystems).toEqual(expected);
    });

    it('should return an observable that emits the result for CH discriminator.', () => {
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);

      const service: TicksheetService = TestBed.get(TicksheetService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const estimateId: string = 'estimateId';
      const discriminator = Discriminator.CH;
      config.systemURI = 'https://systems';

      let resultSystems: FlatSystemsView[];
      const result = service.getFlatSystems(estimateId);
      expect(result).toBeTruthy();
      result.subscribe(result => resultSystems = result);

      const testRequest = httpTestingController.expectOne(config.systemURI + '/listflattenedsystems/' + estimateId + '/' + discriminator);
      const expected: FlatSystemsView[] = [<any>{ id: '1234' }];
      testRequest.flush(expected);

      expect(resultSystems).toEqual(expected);
    });
  });
});
