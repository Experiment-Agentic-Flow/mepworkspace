import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AnnotationsConfig } from '../config/annotations.config';
import { AnnotationsService } from './annotations.service';

describe('EstimateLineItemService', () => {
  const topazItem = {
    itemType: 'itemType',
    size: 'No Size',
    measureType: 'Length',
    trimbleLabor: '100.90',
    usPrice: 123.89,
    pricePerUnit: '100',
    manufacturerId: ' ',
    manufacturerName: 'test manufacturer',
    fittingUnitsName: ' ',
    installType: ' ',
    longDescription: 'Test description',
    materialName: ' ',
    fittingEntryID: '12345',
    fittingIDNumber: ' ',
    productLine: ' ',
    productLineId: ' ',
    product: 'Test Type',
    base64Image: ' ',
    textMatchScore: 1,
    componentGroup: ' ',
    subProductName: ' ',
    usCatalogueNumber: '12345',
    canCatalogueNumber: '12345',
    laborUnit: '100',
    canPrice: 1,
    netPrice: 1,
    unitPrice: 1,
  };

  const config: AnnotationsConfig = <any>{};  

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AnnotationsService,
        { provide: AnnotationsConfig, useFactory: () => config },
      ],
    })
  );

  it('should be created', () => {
    const service: AnnotationsService = TestBed.inject(AnnotationsService);
    expect(service).toBeTruthy();
  });

  describe('getAnnotationsTemplate', () => {
    it('should return the annotations template when successfully fetched from API endpoint', () => {
      const config: AnnotationsConfig = TestBed.inject(AnnotationsConfig);
      config.annotationsURI = 'http://annotations.service/annotations';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      const results = [];
      subject.getAnnotationsTemplate().subscribe(result => results.push(result));

      //const req = httpTestingController.expectOne(`http://annotations.service/annotations/`);
      //expect(req.request.method).toEqual('GET');
    });
  });
});
