import { TestBed } from '@angular/core/testing';
import { TicksheetService } from './ticksheet.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { GridColumn } from '@hcworkspace/content-data';
import { NxModule } from '@nrwl/angular';
import { StoreModule } from '@ngrx/store';
import { LogsFacade } from '@hcworkspace/logger';
import { take } from 'rxjs/operators';
import { PersistConfig } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '../+state/license/license.facade';
import { of } from 'rxjs';
import { PersistConfigService } from '../config/services/persist-config.service';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

describe('TicksheetService', () => {
  const config: PersistConfig = <any>{};

  const licenseFacadeStub = <any>{
    isCHLicenseFlag$: of(),
    isUkLicenseFlag$: of()
  }

  const logsFacade: LogsFacade = <any>{
    saveLog() { }
  }

  const estimatesFacade = <any>{
    selectedEstimateMeasurementSystem$: of(<any>{})
  }

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [
        TicksheetService,
        { provide: PersistConfigService, useFactory: () => config },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacade}
    ]
    })
  );

  it('should be created', () => {
    const service = TestBed.inject(TicksheetService);
    expect(service).toBeTruthy();
  });

  it('should getColumns() that are specific for US content ', () => {
    const service = TestBed.inject(TicksheetService);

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

  describe('getContentData', () => {
    it('should return an array of search results', () =>{
      const searchTerm = {
        searchWords: "test_search"
      }
      const config: PersistConfig = TestBed.inject(PersistConfigService);
      config.consumerURI = 'http://ticksheet.service/';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TicksheetService = TestBed.inject(TicksheetService);

      const results = [];
      subject.getContentData(<any>searchTerm).subscribe(result => results.push(result));

      const testRequest = httpTestingController.expectOne('http://ticksheet.service/');      
      
      testRequest.flush(<any>[{manufacturerName: "test man",base64Image: "test base image"}]);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.consumerURI);
      expect(testRequest.request.body).toEqual(searchTerm);

      //expect(results.length).toEqual(1);
      expect(results[0]).toEqual([{ manufacturerName: 'test man', base64Image: 'data:image/png;base64,test base image' }]);
    });

    it('should handle errors from the web service saving to a log and returning an empty result', () =>{
      const searchTerm = {
        searchWords: "test_search"
      }
      const config: PersistConfig = TestBed.inject(PersistConfigService);
      config.consumerURI = 'http://ticksheet.service/';
      let errResponse: any;
      const logFacadeSpy = spyOn(logsFacade, 'saveLog');
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TicksheetService = TestBed.inject(TicksheetService);      
      const results = [];
      subject.getContentData(<any>searchTerm).subscribe(result => results.push(result));

      const testRequest = httpTestingController.expectOne('http://ticksheet.service/');      
      const mockErrorResponse = { status: 400, statusText: 'Bad Request' };
      testRequest.flush("Get Content Data error", mockErrorResponse);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.consumerURI);
      expect(testRequest.request.body).toEqual(searchTerm);
      expect(logFacadeSpy).toHaveBeenCalledWith("getConfigureMaterialParts failed: Http failure response for http://ticksheet.service/: 400 Bad Request", "error" );
      expect(results[0]).toEqual([]);
    });

    it('should return an empty array if the data is null', () =>{
      const searchTerm = {
        searchWords: "test_search"
      }
      const config: PersistConfig = TestBed.inject(PersistConfigService);
      config.consumerURI = 'http://ticksheet.service/';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: TicksheetService = TestBed.inject(TicksheetService);

      const results = [];
      subject.getContentData(<any>searchTerm).subscribe(result => results.push(result));

      const testRequest = httpTestingController.expectOne('http://ticksheet.service/');      
      
      testRequest.flush(null);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.consumerURI);
      expect(testRequest.request.body).toEqual(searchTerm);

      //expect(results.length).toEqual(1);
      expect(results[0]).toEqual([]);
    });
  });
});
