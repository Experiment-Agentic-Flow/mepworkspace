import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SettingsDataAccessConfig } from '../config/settings.config';
import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  let service: SettingsService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    const config: SettingsDataAccessConfig = {
      corsaApiUrl: 'http://api.test',
    } as SettingsDataAccessConfig;

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        SettingsService,
        { provide: SettingsDataAccessConfig, useValue: config },
      ],
    });

    service = TestBed.inject(SettingsService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should map workshop items from search response', () => {
    const response = {
      items: [
        { id: '1', name: 'Fabrication Bay A' },
        { id: '2', name: 'Fabrication Bay B' },
      ],
      totalCount: 2,
      pageNumber: 1,
      pageSize: 10,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false,
    };

    service.getWorkshops().subscribe((workshops) => {
      expect(workshops).toEqual(response.items);
    });

    const request = httpTestingController.expectOne('http://api.test/workshop/search');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toBeNull();
    request.flush(response);
  });

  it('should fallback to empty array when response items is null', () => {
    const response = {
      items: null,
      totalCount: 0,
      pageNumber: 1,
      pageSize: 10,
      totalPages: 0,
      hasPreviousPage: false,
      hasNextPage: false,
    };

    service.getWorkshops().subscribe((workshops) => {
      expect(workshops).toEqual([]);
    });

    const request = httpTestingController.expectOne('http://api.test/workshop/search');
    expect(request.request.method).toBe('POST');
    request.flush(response);
  });

  it('should include request options when api messages context is provided', () => {
    const response = {
      items: [],
      totalCount: 0,
      pageNumber: 1,
      pageSize: 10,
      totalPages: 0,
      hasPreviousPage: false,
      hasNextPage: false,
    };

    service.getWorkshops('settings.workshop-list').subscribe((workshops) => {
      expect(workshops).toEqual([]);
    });

    const request = httpTestingController.expectOne('http://api.test/workshop/search');
    expect(request.request.method).toBe('POST');
    expect(request.request.context).toBeTruthy();
    request.flush(response);
  });

  it('should create workshop', () => {
    const workshop = { id: '1', name: 'Fabrication Bay A' };

    service.createWorkshop({ name: 'Fabrication Bay A' }).subscribe((result) => {
      expect(result).toEqual(workshop);
    });

    const request = httpTestingController.expectOne('http://api.test/workshop');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ name: 'Fabrication Bay A' });
    request.flush(workshop);
  });

  it('should update workshop', () => {
    const workshop = { id: '1', name: 'Fabrication Bay Updated' };

    service.updateWorkshop('1', { name: 'Fabrication Bay Updated' }).subscribe((result) => {
      expect(result).toEqual(workshop);
    });

    const request = httpTestingController.expectOne('http://api.test/workshop/1');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ name: 'Fabrication Bay Updated' });
    request.flush(workshop);
  });

  it('should delete workshop', () => {
    service.deleteWorkshop('1').subscribe((result) => {
      expect(result).toBeNull();
    });

    const request = httpTestingController.expectOne('http://api.test/workshop/1');
    expect(request.request.method).toBe('DELETE');
    request.flush(null);
  });
});
