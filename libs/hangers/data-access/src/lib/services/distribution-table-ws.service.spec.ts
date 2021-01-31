import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DistributionPreferences } from '../models/distribution-preferences.model';
import { Table } from '../models/table.model';

import { DistributionTableWsService } from './distribution-table-ws.service';
import { DistributionTableWsServiceMocks } from './distribution-table-ws.service.mocks';

export const mockTable: Table = {
  id: 'dummy',
  presetName: 'dummy',
  distributionDimensionsList: null
};

export const mockTables: Table[] = [
  {
    id: '1',
    presetName: 'dummy',
    distributionDimensionsList: [{ diameter: 1, maxHangersDistance: 2 }, { diameter: 10, maxHangersDistance: 23 }]
  },
  {
    id: '2',
    presetName: 'dummytwo',
    distributionDimensionsList: [{ diameter: 5, maxHangersDistance: 78 }, { diameter: 1, maxHangersDistance: 25 }]
  }
];

export const newTable: Table = {
  id: 'dummy',
  presetName: 'new',
  distributionDimensionsList: null
};

export const updateTable: Table = {
  id: 'dummy',
  presetName: 'update',
  distributionDimensionsList: null
};

export const mockPreference: DistributionPreferences = {
  equalDistances: false,
  distanceFromFitting: 22,
  tableId: '5fbbcbe60a11b2990615454c'
};

fdescribe('DistributionTableWsService', () => {
  let service: DistributionTableWsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DistributionTableWsService, DistributionTableWsServiceMocks],
      imports: [HttpClientTestingModule]
    });
    httpMock = TestBed.inject(HttpTestingController);
    service = TestBed.inject(DistributionTableWsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get the correct table', () => {
    service.getTable('5fc7b552f019caab3a653370').subscribe((table: Table) => {
      expect(table.presetName).not.toBe(null);
      expect(JSON.stringify(table)).toEqual(JSON.stringify(mockTable));
    });

    const req = httpMock.expectOne(
      DistributionTableWsServiceMocks.baseUrl + `Table/5fc7b552f019caab3a653370`,
      'call GET method'
    );
    expect(req.request.method).toBe('GET');
  });

  it('should get all tables', () => {
    service.getAllTables().subscribe((tables: Table[]) => {
      expect(tables.length).not.toBe(null);
      expect(JSON.stringify(tables)).toEqual(JSON.stringify(mockTable));
    });

    const req = httpMock.expectOne(DistributionTableWsServiceMocks.baseUrl + `Table`, 'call GET method');
    expect(req.request.method).toBe('GET');
  });

  it('should post the correct data', () => {
    service.createTable(newTable).subscribe(tableData => {
      expect(tableData.PresetName).toEqual('new');
    });

    service.getLast().subscribe(tableData => {
      expect(tableData.PresetName).toEqual('new');
      console.log(tableData.PresetName);
    });

    const req = httpMock.expectOne(DistributionTableWsServiceMocks.baseUrl + `Table/create`, 'call POST method');
    expect(req.request.method).toBe('POST');
  });

  it('should put the correct data', () => {
    service.updateTable('5fc7b552f019caab3a653370', mockTable).subscribe(tableData => {
      expect(tableData.PresetName).toEqual('first');
    });

    const req = httpMock.expectOne(
      DistributionTableWsServiceMocks.baseUrl + `Table/update/5fc7b552f019caab3a653370`,
      'call PUT method'
    );
    expect(req.request.method).toBe('PUT');
  });

  it('should get the correct distributionPreference', () => {
    service.getDistributionPreferences('5fbbcbe60a11b2997777454c').subscribe((preference: DistributionPreferences) => {
      expect(preference.distanceFromFitting).not.toBe(null);
      expect(JSON.stringify(preference)).toEqual(JSON.stringify(mockPreference));
    });

    const req = httpMock.expectOne(
      DistributionTableWsServiceMocks.baseUrl + `DistributionPreferences/5fbbcbe60a11b2997777454c`,
      'call to api'
    );
    expect(req.request.method).toBe('GET');

    httpMock.verify();
  });
});
