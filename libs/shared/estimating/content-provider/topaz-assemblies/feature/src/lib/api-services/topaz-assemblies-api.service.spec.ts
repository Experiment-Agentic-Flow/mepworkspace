import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TopazAssembliesApiService } from './topaz-assemblies-api.service';
import { TopazAssembliesSearchConfigFactory } from '../search-config/topaz-assemblies-search-config.factory';

describe('TopazAssembliesApiService    ', () => {
  const  topazAssembliesSearchConfigFactory = MockService(TopazAssembliesSearchConfigFactory);

  beforeEach(() => {
  
    TestBed.configureTestingModule({
      providers: [
        TopazAssembliesApiService , 
        { provide: TopazAssembliesSearchConfigFactory, useValue: topazAssembliesSearchConfigFactory }
      ],
    });
  });

  describe('getSearchConfig', () => {
    it('should call getSearchConfig on the TopazAssembliesSearchConfigFactory', () => {
        jest.spyOn(topazAssembliesSearchConfigFactory, 'getSearchConfig').mockReturnValue(of(<any>{}));
      const service = TestBed.inject(TopazAssembliesApiService  );

      service.getSearchConfig(<any>{id: "1234"});

      
      expect(topazAssembliesSearchConfigFactory.getSearchConfig).toHaveBeenCalledWith({id: "1234"});
    });
  });
});