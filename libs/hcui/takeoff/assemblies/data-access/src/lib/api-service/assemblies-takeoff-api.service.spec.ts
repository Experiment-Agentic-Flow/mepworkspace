import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { AssemblyTakeoffService } from '../services/assembly-takeoff.service';
import { AssembliesTakeoffApiService } from './assemblies-takeoff-api.service';
import { of } from 'rxjs';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('EstimateTakeoffApiService', () => {
  let assemblyTakeoffService: AssemblyTakeoffService;

  beforeEach(() => {
    assemblyTakeoffService = MockService(AssemblyTakeoffService);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssembliesTakeoffApiService, 
        { provide: assemblyTakeoffService, useValue: AssemblyTakeoffService },
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' }
      ]
    });
  });

  describe('getAssemblyContents', () => {
    it('should call the getAssemblyContents from the assemblyTakeoffService service', () => {
      const assembliesTakeoffApiService = TestBed.inject(AssembliesTakeoffApiService);
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      jest.spyOn(assemblyTakeoffService, 'getAssemblyContents').mockReturnValue(of([]));

      assembliesTakeoffApiService.getAssemblyContents('estimateId', 'id');

      expect(assemblyTakeoffService.getAssemblyContents).toHaveBeenCalledWith('estimateId', 'id');
    });
  });


});
