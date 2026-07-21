import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PickListName } from '@hcworkspace/fabui/shared/picklist/models';
import { PickListDataAccessConfig } from '../config/picklist.config';
import { PickListService } from './picklist.service';

describe('PickListService', () => {
  let httpMock: HttpTestingController;
  let service: PickListService;
  let apiUrl: string;

  beforeEach(() => {
    const config: PickListDataAccessConfig = {
      corsaApiUrl: 'http://api.test',
    } as PickListDataAccessConfig;

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PickListService, { provide: PickListDataAccessConfig, useValue: config }],
    });

    httpMock = TestBed.inject(HttpTestingController);
    service = TestBed.inject(PickListService);
    apiUrl = TestBed.inject(PickListDataAccessConfig).corsaApiUrl;
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should request picklists with list query params', () => {
    const list: PickListName[] = ['Status', 'Priority'];

    service.getPickList(list).subscribe((response) => {
      expect(response.picklists?.length).toBe(1);
    });

    const req = httpMock.expectOne((request) => request.url === `${apiUrl}/picklists`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.getAll('list')).toEqual(list);

    req.flush({ picklists: [{ name: 'Status', items: [] }] });
  });
});
