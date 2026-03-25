import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';

import { PublicationType } from '@hcworkspace/building-materials-publications/file-generation/model';

import { FileGenerationService } from './file-generation.service';

describe('FileGenerationService', () => {
  let service: FileGenerationService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), FileGenerationService],
    });

    service = TestBed.inject(FileGenerationService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should return delayed mock publication types by default', fakeAsync(() => {
    let result: PublicationType[] | undefined;

    service.getPublicationTypes().subscribe((response) => {
      result = response;
    });

    expect(result).toBeUndefined();

    tick(500);

    expect(result).toEqual([
      { publicationKey: 1, shortName: 'ED', name: 'Electrical Distributor Price Directory' },
      { publicationKey: 2, shortName: 'ES', name: 'Electrical Supplies Price Directory' },
      { publicationKey: 5, shortName: 'ETB', name: 'Electrical Trade Book' },
      { publicationKey: 6, shortName: 'NPI', name: 'National Price Index' },
    ]);
  }));

  it('should call http endpoint when mockResponse is false', () => {
    const expectedResponse: PublicationType[] = [{ publicationKey: 10, shortName: 'TEST', name: 'Test Publication' }];
    let result: PublicationType[] | undefined;

    service.getPublicationTypes(false).subscribe((response) => {
      result = response;
    });

    const request = httpTestingController.expectOne('url/publicationTypes');
    expect(request.request.method).toBe('GET');

    request.flush(expectedResponse);

    expect(result).toEqual(expectedResponse);
  });
});
