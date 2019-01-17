import EstimatesResolverService from './estimates-resolver.service';
import { inject } from '@angular/core';

describe('EstimatesResolver', () => {

  let subject: EstimatesResolverService;

  beforeEach(() => {


    TestBed.configureTestingModule({
      
      providers: [
        EstimatesResolverService,
      ]
    });

    subject = TestBed.get(EstimatesResolverService);
  });

  it('should be created', inject([EstimatesResolverService], (service: EstimatesResolverService) => {
    expect(service).toBeTruthy();
  }));

  it('should resolve the list of estimates before navigating to the estimates page', () => {
  });
});