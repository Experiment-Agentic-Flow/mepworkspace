import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { AssemblyTakeoffService } from '../services/assembly-takeoff.service';
import { AssembliesTakeoffApiService } from './assemblies-takeoff-api.service';
import { of } from 'rxjs';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { AssemblyFacade } from '../+state/assembly/assembly.facade';

describe('AssembliesTakeoffApiService', () => {
  let assemblyTakeoffService: AssemblyTakeoffService;

  beforeEach(() => {
    assemblyTakeoffService = MockService(AssemblyTakeoffService);

    const assemblyFacade = MockService(AssemblyFacade);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssembliesTakeoffApiService, 
        { provide: AssemblyTakeoffService, useValue: assemblyTakeoffService },
        { provide: AssemblyFacade, useValue: assemblyFacade },
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' }
      ]
    });
  });

  describe('getAssemblyContents', () => {
    it('should call the getTypicalDefinition from the typicals service', () => {
      const assembliesTakeoffApiService = TestBed.inject(AssembliesTakeoffApiService);
      const assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      jest.spyOn(assemblyTakeoffService, 'getAssemblyContents').mockReturnValue(of([]));

      assembliesTakeoffApiService.getAssemblyContents('estimateId', 'id');

      expect(assemblyTakeoffService.getAssemblyContents).toHaveBeenCalledWith('estimateId', 'id');
    });
  });

  describe('designationSelectedForTakeoff', () => {
    it('should call the designationSelectedForTakeoff on the assembly Facade', () => {
      const assembliesTakeoffApiService = TestBed.inject(AssembliesTakeoffApiService);
      const assemblyFacade = TestBed.inject(AssemblyFacade);
      jest.spyOn(assemblyFacade, 'designationSelectedForTakeoff');

      assembliesTakeoffApiService.designationSelectedForTakeoff('catalog', 'item-id', 'designation-name');

      expect(assemblyFacade.designationSelectedForTakeoff).toHaveBeenCalledWith('catalog', 'item-id', 'designation-name');
    });
  });
});
