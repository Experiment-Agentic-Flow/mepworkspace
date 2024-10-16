/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { CurateSearchService } from './curate-search.service';
import { BackendService } from './backend.service';
import { BuildingDataApiService } from '../sysque-apis/building-data-api.service';
import { of } from 'rxjs';

import { Discipline, ResultInformation } from '../../../../feature/src/lib/models/result-information';

import { CurateSearchVm } from '../../../..//feature/src/lib/models/curate-search-vm';
import { DocumentResult } from '@hcworkspace/sysque/toolbelt/data-access';
import { FittingTreeView } from '@hcworkspace/sysque/toolbelt/feature';

const backendService = <BackendService>{};
const buildDataApiService = <BuildingDataApiService>{};
backendService.getCurateGroups = jest.fn(() => of(['group1', 'group2']));
backendService.getInstallTypes = jest.fn(() => of(['installType1', 'installType2']));
backendService.getManufacturers = jest.fn(() => of(['manufacturer1', 'manufacturer2']));
backendService.getProductTypes = jest.fn(() => of(['productType1', 'productType2']));
backendService.getSubProductTypes = jest.fn(() => of(['subProductType1', 'subProductType2']));
backendService.getMaterialTypes = jest.fn(() => of(['materialType1', 'materialType2']));
buildDataApiService.GetFittingDataByQuery = jest.fn(() => Promise.resolve([]));

describe('CurateSearchService', () => {
  let service: CurateSearchService;
  let buildDataApiService: BuildingDataApiService = {
    getSizeData : jest.fn()
  } as unknown as BuildingDataApiService;
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CurateSearchService,
        { provide: BackendService, useValue: backendService },
        { provide: BuildingDataApiService, useValue: buildDataApiService },
      ],
    });

    service = TestBed.inject(CurateSearchService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get fitting sizes for documents', async () => {
    const mockDocuments: ResultInformation[] = [
      {
        FittingId: 1, sizes: [],
        ManufacturerResult: '',
        NameResult: '',
        ImagePath: '',
        Image: '',
        Path: '',
        Discipline: Discipline.None,
        FittingIdNumber: ''
      },
      {
        FittingId: 2, sizes: [],
        ManufacturerResult: '',
        NameResult: '',
        ImagePath: '',
        Image: '',
        Path: '',
        Discipline: Discipline.None,
        FittingIdNumber: ''
      }
    ];

    const mockSizes = ['size1', 'size2'];

    jest.spyOn(buildDataApiService, 'getSizeData').mockReturnValue(Promise.resolve(mockSizes));

    const result = await service.getFittingSizes(mockDocuments);

    expect(result).toEqual(mockDocuments);
    expect(buildDataApiService.getSizeData).toHaveBeenCalledTimes(2);
    expect(mockDocuments[0].sizes).toEqual(mockSizes);
    expect(mockDocuments[1].sizes).toEqual(mockSizes);
  });
  
  it('should return the correct result', (done) => {
    service.getCurateSearchOption().subscribe((result) => {
      expect(result).toEqual({
        groups: ['group1', 'group2'],
        installTypes: ['installType1', 'installType2'],
        manufacturers: ['manufacturer1', 'manufacturer2'],
        productTypes: ['productType1', 'productType2'],
        subProductTypes: ['subProductType1', 'subProductType2'],
        materialTypes: ['materialType1', 'materialType2'],
      });

      done();
    });
  });

  it('should return the correct result when there are no results', async () => {
    const mockQuery = new CurateSearchVm();
    const result = await service.getFittingDataByQuery(mockQuery, 0, 'Imperial');

    expect(result).toEqual([]);
  });

  it('should return the correct result when there are results with base64Image', async () => {
    const document: DocumentResult = {
      _id: 'mockId',
      base64Image: 'mockBase64Image',
      catalogLocation: 'mockCatalogLocation',
      catalogName: 'mockCatalogName',
      componentGroup: 'mockComponentGroup',
      componentGroupID: 2,
      discontinued: false,
      installType: 'mockInstallType',
      installTypeID: 2,
      manufacturerID: 2,
      materialID: 2,
      fittingEntryID: 2,
      fittingIDNumber: 'string',
      fittingTypeID: 2,
      fittingUnitsName: 'string',
      isFittingDataDocument: true,
      longDescription: '',
      manufProductLineID: 2,
      manufacturerAbbreviation: 'string',
      manufacturerName: 'string;',
      materialName: 'string',
      materialSchedule: 'string',
      numberOfConnections: 5,
      product: '',
      productDiscipline: 'string',
      productDisciplineID: 4,
      productLine: 'string',
      productURL: 'string',
      schedule: 'string',
      scheduleID: 3,
      shortDescription: '',
      subProductID: 3,
      subProductName: 'string',
      sysQueLongDescription: 'string',
      textMatchScore: 'string',
      unitsName: 'string',
      unitsOriginID: 3,
      valveClass: 'string',
      valveClassID: 4,
      sizes: undefined,
    };
    buildDataApiService.GetFittingDataByQuery = jest.fn(() => Promise.resolve([document]));

    const base64Image = 'data:image/png;base64,mockBase64Image';
    const mockQuery = new CurateSearchVm();
    const mockResultInfo = new ResultInformation();

    mockResultInfo.Path = base64Image;
    mockResultInfo.Discipline = 2;
    mockResultInfo.FittingId = 2;
    mockResultInfo.FittingIdNumber = 'string';
    mockResultInfo.ManufacturerResult = 'string';
    mockResultInfo.NameResult = 'string';

    service.getFittingDataByQuery(mockQuery, 0, 'Imperial').then((result) => {
      expect(result).toEqual([mockResultInfo]);
    });
  });

  it('should return the correct result when there are results with base64Image', async () => {
    const document: DocumentResult = {
      _id: 'mockId',
      base64Image: 'mockBase64Image',
      catalogLocation: 'mockCatalogLocation',
      catalogName: 'mockCatalogName',
      componentGroup: 'mockComponentGroup',
      componentGroupID: 2,
      discontinued: false,
      installType: 'mockInstallType',
      installTypeID: 2,
      manufacturerID: 2,
      materialID: 2,
      fittingEntryID: 2,
      fittingIDNumber: 'string',
      fittingTypeID: 2,
      fittingUnitsName: 'string',
      isFittingDataDocument: true,
      longDescription: '',
      manufProductLineID: 2,
      manufacturerAbbreviation: 'string',
      manufacturerName: 'string',
      materialName: 'string',
      materialSchedule: 'string',
      numberOfConnections: 5,
      product: '',
      productDiscipline: 'string',
      productDisciplineID: 4,
      productLine: 'string',
      productURL: 'string',
      schedule: 'string',
      scheduleID: 3,
      shortDescription: '',
      subProductID: 3,
      subProductName: 'string',
      sysQueLongDescription: 'string',
      textMatchScore: 'string',
      unitsName: 'string',
      unitsOriginID: 3,
      valveClass: 'string',
      valveClassID: 4,
      sizes: undefined,
    };
    buildDataApiService.GetFittingDataByQuery = jest.fn(() => Promise.resolve([document]));

    const base64Image = 'assets/img/ItemImage.png';

    const mockResultInfo = new ResultInformation();

    mockResultInfo.Path = base64Image;
    mockResultInfo.Discipline = 2;
    mockResultInfo.FittingId = 2;
    mockResultInfo.FittingIdNumber = 'string';
    mockResultInfo.ManufacturerResult = 'string';
    mockResultInfo.NameResult = 'string';
    service.getResultInformation(document, 'Imperial').then((result) => {
      expect(result).toEqual(mockResultInfo);
    });
  }),
    it.each([
      { installType: '', componentGroup: '', productDisciplineId: 2, excepted: Discipline.PlumbingPiping },
      { installType: '', componentGroup: '', productDisciplineId: 4, excepted: Discipline.Electrical },
      { installType: '', componentGroup: '', productDisciplineId: 5, excepted: Discipline.SheetMetal },
      { installType: '', componentGroup: '', productDisciplineId: 6, excepted: Discipline.Mep },
      { installType: '', componentGroup: '', productDisciplineId: 8, excepted: Discipline.Discontinued },
      { installType: '', componentGroup: '', productDisciplineId: 9, excepted: Discipline.CableTray },
      { installType: 'Hanger', componentGroup: 'Hanger', productDisciplineId: 8, excepted: Discipline.Hangers },
    ])(
      'should return the correct discipline',
      async ({ installType, componentGroup, productDisciplineId, excepted }) => {
        const result = await service.getDiscipline(installType, componentGroup, productDisciplineId);

        expect(result).toEqual(excepted);
      }
    );

  it('should return the correct result for productDisciplineID', async () => {
    const mockQuery = new CurateSearchVm();
    mockQuery.productDisciplineID = [0, 1];

    service.getFittingDataByQuery(mockQuery, 0, 'Imperial').then((result) => {
      expect(result.length).toEqual(2);
    });
  });

  it('should return the correct data source when sizes are provided', () => {
    const sizes = ['size1', 'size2', 'size3'];
    const expectedDataSource = [
      { text: 'Add to System' },
      { text: 'Sizes', items: [{ text: 'size1' }, { text: 'size2' }, { text: 'size3' }] },
    ];

    const result = service.getDataSource(sizes);

    expect(result).toEqual(expectedDataSource);
  });

  it('should return the correct data source when no sizes are provided', () => {
    const expectedDataSource = [{ text: 'Add to System' }];

    const result = service.getDataSource(['']);

    expect(result).toEqual(expectedDataSource);
  });

  it('should return the correct result information from tree view folder items', async () => {
    const treeViewItems = [
      {
        id: '1',
        text: 'label1',
        expanded: false,
        isFolder: true,
        scheduleID: '123',
        image: 'image1',
        fittingIDNumber: '123',
        fittingEntryID: 0,
        manufacturerName: 'manufacturer1',
        items: [
          {
            id: '1_1',
            text: 'label1_1',
            expanded: false,
            isFolder: false,
            scheduleID: '123',
            image: 'image1',
            fittingIDNumber: '123',
            fittingEntryID: 0,
            manufacturerName: 'manufacturer1',
            items: [],
          },
        ],
      },
    ] as FittingTreeView[];

    const result = await service.getResultInformationFromTreeViewFolderItems(treeViewItems);

    const expectedInformation = [
      {
        Discipline: 0,
        FittingId: 0,
        FittingIdNumber: '123',
        ManufacturerResult: 'manufacturer1',
        NameResult: 'label1',
        Image: 'image1',
        ImagePath: 'data:image/png;base64,image1',
        Path: '',
        sizes: [
          {
            text: 'Add to System',
          },
        ],
      },
    ];
    expect(result).toEqual(expectedInformation);
  });
});
