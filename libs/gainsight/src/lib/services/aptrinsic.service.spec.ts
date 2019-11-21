import { TestBed } from '@angular/core/testing';
import { AptrinsicService } from './aptrinsic.service';
import { GainsightConfigService } from './GainsightConfigService';


describe('GlobalObjectService', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      {provide: GainsightConfigService, useValue: {} }
    ]



  }));

  it('should be created', () => {
    const service: AptrinsicService = TestBed.get(AptrinsicService);
    expect(service).toBeTruthy();
  });
});
