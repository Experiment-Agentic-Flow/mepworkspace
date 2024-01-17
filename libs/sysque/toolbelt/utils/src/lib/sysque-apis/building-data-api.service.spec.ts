import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { BuildingDataApiService } from './building-data-api.service';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { CurateSearchVm, QueryParams } from '../../../../feature/src/lib/models/curate-search-vm';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { BaseApiService } from './base-api.service';
import { selectCurateSearchLastIndex } from '../../../../feature/src/lib/+state/tool-belt.selector';
import { selectLastCurateSearchQuery } from '../../../../feature/src/lib/+state/curate-search/curate-search-selector';

const massageService = <DotNetRequestMessageService>{}
const baseApiService = <BaseApiService>{}
const mockResponse : any =
 {
  data: {
    document: [
      {
        isFittingDataDocument: true,
        base64Image: null,
        catalogLocation: ".\\Imperial\\Conduit\\Prime Conduit\\E_PVC Rigid Conduit Sch40 Solvent\\PVC\\Sch40",
        catalogName: "E_PVC Rigid Conduit Sch40 Solvent.pdf",
        componentGroup: "Conduit",
        componentGroupID: 13,
        discontinued: false,
        fittingEntryID: 223743,
        fittingIDNumber: "242237431297658611",
        fittingTypeID: 105,
        fittingUnitsName: "Imperial",
        _id: "64c36bba5523b8ffb42ceebc",
        installType: "SolventWeld",
        installTypeID: 8,
        longDescription: "PVC 490-010 Rigid Nonmetallic Conduit Sch40 PExBELL",
        manufacturerAbbreviation: "PCI",
        manufacturerID: 683,
        manufacturerName: "Prime Conduit",
        manufProductLineID: 12976,
        materialID: 25,
        materialName: "PVC",
        materialSchedule: "Sch40",
        numberOfConnections: 2,
        product: "Conduit",
        productDiscipline: "Electrical",
        productDisciplineID: 4,
        productLine: "E_PVC Rigid Conduit Sch40 Solvent",
        productURL: "0",
        schedule: "Sch40",
        scheduleID: 5,
        shortDescription: "Conduit",
        subProductID: 586,
        subProductName: "E-Conduit",
        sysQueLongDescription: "PCI PVC 490-010 Rigid Nonmetallic Conduit Sch40 PExHUB",
        textMatchScore: null,
        unitsName: "Imperial",
        unitsOriginID: 1,
        valveClass: "None",
        valveClassID: 1
      }
    ]
  }
 };

describe('BuildingDataApiService', () => {
  let service: BuildingDataApiService;
  let httpMock: HttpTestingController;
  let store: Store;
  const environment = {
    production: false,
  };

  beforeEach(() => {
    baseApiService.getAccessToken = jest.fn().mockReturnValue('123');
    baseApiService.initHeaders = jest.fn();
    baseApiService.createBasicHeaders = jest.fn().mockReturnValue('123');
    baseApiService.post = jest.fn().mockReturnValue(mockResponse);
    
    massageService.sendRequest = jest.fn().mockReturnValue('123');
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        BuildingDataApiService,
        { provide: DotNetRequestMessageService, useValue: massageService},
        { provide: BaseApiService, useValue: baseApiService},
        provideMockStore({
          initialState: {curateSearchLastIndex:0},
          selectors: [
            { selector: selectLastCurateSearchQuery, value: new CurateSearchVm() },
            {selector: selectCurateSearchLastIndex, value:0}
          ]
        }),
        { provide: 'APP_ENVIRONMENT', useValue: environment }

      ],
    });

    service = TestBed.inject(BuildingDataApiService);
    store = TestBed.inject(Store);
  });

 

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get fitting data by query', async () => {
    service.apiDomain ="localhost";
    const mockQuery = new QueryParams();
    service.GetFittingDataByQuery(mockQuery ,0, true, true).then((result) => {
      expect(result).toEqual(mockResponse.data.documents);
     
    });

  });

  it('should get fitting data by query', async () => {
    service.apiDomain ="localhost";
    const mockQuery = new QueryParams();
    service.GetFittingDataByQuery(mockQuery ,0, true, false).then((result) => {
      expect(result).toEqual(mockResponse.data.documents);
     
    });

  });

  it('should get fitting data by query', async () => {
    service.apiDomain ="localhost";
    const mockQuery = new QueryParams();
    service.GetFittingDataByQuery(mockQuery ,0, false, false).then((result) => {
      expect(result).toEqual(mockResponse.data.documents);
     
    });

  });

  
  it('should return the correct sizes when fittingSize.decSizes is not null', async () => {
    const fittingEntryId = 123;
    const mockResponse = {
      sizes: [
        { decSizes: [{ widthOrDiameter: 1.234 }, { widthOrDiameter: 5.678 }] },
        { decSizes: [{ widthOrDiameter: 9.012 }, { widthOrDiameter: 3.456 }] },
      ],
    };
    const expectedSizes = ['1.234x5.678', '9.012x3.456'];

    jest.spyOn(service, 'get').mockReturnValue(Promise.resolve(mockResponse));

    const result = await service.getSizeData(fittingEntryId);

    expect(result).toEqual(expectedSizes);
  });



  it('should return the correct sizes when fittingSize.decSizes is not null', async () => {
    const fittingEntryId = 123;
    const mockResponse = {
      sizes: [
        { decSizes: null },
        { decSizes: null},
      ],
    };
    const expectedSizes:any[] = [];

    jest.spyOn(service, 'get').mockReturnValue(Promise.resolve(mockResponse));

    const result = await service.getSizeData(fittingEntryId);

    expect(result).toEqual(expectedSizes);
  });


  it('should remove the specified character from the end of the string', () => {
    const inputString = 'helloooo';
    const charToRemove = 'o';
    const expectedString = 'hell';

    const result = service.trimEnd(inputString, charToRemove);

    expect(result).toEqual(expectedString);
  });

  it('should return the original string when it does not end with the specified character', () => {
    const inputString = 'hello';
    const charToRemove = 'a';
    const expectedString = 'hello';

    const result = service.trimEnd(inputString, charToRemove);

    expect(result).toEqual(expectedString);
  });



  it('should return an empty string when the input string is an empty string', () => {
    const inputString = '';
    const charToRemove = 'o';
    const expectedString = '';

    const result = service.trimEnd(inputString, charToRemove);

    expect(result).toEqual(expectedString);
  });


});