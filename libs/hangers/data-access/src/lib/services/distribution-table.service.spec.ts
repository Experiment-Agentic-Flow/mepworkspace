import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Observable, of } from 'rxjs';
import { DistributionPreferences } from '../models/distribution-preferences.model';
import { Table } from '../models/table.model';
import 'rxjs/add/observable/of';
import { DistributionTableService } from './distribution-table.service';
import { DistributionTableWsServiceMocks } from './distribution-table.service.mocks';
import { HttpClient } from '@angular/common/http';
import { HarcodedUserTables } from '../repositories/harcoded-user-tables.repository';

export const mockTable: Table = {
  id: 'dummy',
  presetName: 'dummy',
  distributionDimensionsList: null,
};

export const newTable: Table = {
  id: 'dummy',
  presetName: 'new',
  distributionDimensionsList: null
};

export const mockPreference: DistributionPreferences = {
  equalDistances: false,
  distanceFromFitting: 22,
  tableId: '5fbbcbe60a11b2990615454c'
};

describe('DistributionTableWsService', () => {
  let service: DistributionTableService;
  let httpClient: HttpClient;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DistributionTableService, DistributionTableWsServiceMocks],
      imports: [HttpClientTestingModule],
    });
    httpClient = TestBed.inject(HttpClient);
    service = TestBed.inject(DistributionTableService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get the correct table', () => {
    spyOn(httpClient, 'get').and.returnValue(of(mockTable));

    service.getTable('5fc7b552f019caab3a653370').subscribe((table: Table) => {
      expect(table.presetName).not.toBe(null);
      expect(JSON.stringify(table)).toEqual(JSON.stringify(mockTable));
    });
  });

  it('should get all tables', () => {
    spyOn(httpClient, 'get').and.returnValue(of(HarcodedUserTables.Tables));

    service.getAllTables().subscribe((tables: Table[]) => {
      expect(tables.length).not.toBe(null);
      expect(JSON.stringify(tables)).toEqual(JSON.stringify(HarcodedUserTables.Tables));
    });
  });

  it('should post the correct data', () => {
    spyOn(httpClient, 'post').and.returnValue(of(newTable));

    service.createTable(newTable).subscribe((table) => {
      expect(JSON.stringify(table)).toEqual(JSON.stringify(newTable));
    });
  });

  it('should put the correct data', () => {
    spyOn(httpClient, 'put').and.returnValue(of(mockTable));

    service.updateTable('5fc7b552f019caab3a653370', mockTable).subscribe((table) => {
      expect(JSON.stringify(table)).toEqual(JSON.stringify(mockTable));
    });
  });

  it('should get the correct distributionPreference', () => {
    spyOn(httpClient, 'get').and.returnValue(of(mockPreference));

    service.getDistributionPreferences('5fbbcbe60a11b2997777454c').subscribe((preference: DistributionPreferences) => {
      expect(preference.distanceFromFitting).not.toBe(null);
      expect(JSON.stringify(preference)).toEqual(JSON.stringify(mockPreference));
    });
  });
});
