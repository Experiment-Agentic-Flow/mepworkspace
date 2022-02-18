import { TestBed } from '@angular/core/testing';
import { BomService } from './bom.service';

describe('BomService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [BomService],
    });
  });

  it('should be created', () => {
    const service: BomService = TestBed.inject(BomService);
    expect(service).toBeTruthy();
  });

  it('should return a mock list of boms when getBomList is called', () => {
    const service: BomService = TestBed.inject(BomService);
    let results = [];
    const resultToReturn = <any>{
      bomName: 'test BOM',
      bomDescription: 'Description of the test BOM',
      sourceType: 'Estimation MEP',
      createDate: new Date(),
      createdBy: 'John',
      lastUpdatedDate: new Date(),
      projectId: null,
    };

    service.getBoms().subscribe((result) => {
      results = result;
    });

    expect(results.length).toEqual(4);
    expect(results[0]).toEqual(resultToReturn);
  });
});
