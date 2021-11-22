import { HttpClient } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DataProvider } from '../mocks/data.provider.mock';
import { DiscoveryService } from './discovery.service';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';

describe('DiscoveryService', () => {
  let service: DiscoveryService;
  let errorHandlerService: ErrorHandlerService;
  let client: HttpClient;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ErrorHandlerService,
        {
          provide: 'discoveryApiUrl',
          useValue: 'apiUrl'
        }
      ]
    });
    service = TestBed.inject(DiscoveryService);
    errorHandlerService = TestBed.inject(ErrorHandlerService);
    client = TestBed.inject(HttpClient);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('mapTopazEntities', () => {
    let result = service.mapEntity(DataProvider.topazEntitiesMock[0]);

    expect(result).not.toBe(null);
    expect(result.id).toEqual(DataProvider.topazMappedEntity.id);
    expect(result.catalogArticleProperties['diameter1Description']).toEqual(DataProvider.topazMappedEntity.catalogArticleProperties['diameter1Description']);
    expect(result.catalogArticleProperties['diameter2Description']).toEqual(DataProvider.topazMappedEntity.catalogArticleProperties['diameter2Description']);
    expect(result.catalogArticleProperties['connectionType1']).toEqual(DataProvider.topazMappedEntity.catalogArticleProperties['connectionType1']);
    expect(result.catalogArticleProperties['connectionType2']).toEqual(DataProvider.topazMappedEntity.catalogArticleProperties['connectionType2']);
  });
});
