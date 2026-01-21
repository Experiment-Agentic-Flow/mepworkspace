import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AssemblyTakeoffService } from '../services/assembly-takeoff.service';
import { AssembliesTakeoffApiService } from './assemblies-takeoff-api.service';

describe('AssembliesTakeoffApiService', () => {
  let service: AssembliesTakeoffApiService;
  let assemblyTakeoffService: AssemblyTakeoffService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssembliesTakeoffApiService,
        {
          provide: AssemblyTakeoffService,
          useValue: MockService(AssemblyTakeoffService),
        },
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' },
      ],
    });

    service = TestBed.inject(AssembliesTakeoffApiService);
    assemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getAssemblyContents', () => {
    it('should call the getAssemblyContents from the assemblyTakeoffService service', () => {
      jest.spyOn(assemblyTakeoffService, 'getAssemblyContents').mockReturnValue(of([]));

      service.getAssemblyContents('estimateId', 'id');

      expect(assemblyTakeoffService.getAssemblyContents).toHaveBeenCalledWith('estimateId', 'id');
    });
  });

  describe('calculateLengthCountAssemblyPriceLabor', () => {
    it('should call the calculateLengthCountAssemblyPriceLabor from the assemblyTakeoffService service', () => {
      const mockAssemblyPriceLabor = {
        price: 0,
        labor: 0,
        unitLabor: 0,
        unitPrice: 0,
        totalLabor: 0,
        totalPrice: 0,
      };
      jest
        .spyOn(assemblyTakeoffService, 'calculateLengthCountAssemblyPriceLabor')
        .mockReturnValue(of(mockAssemblyPriceLabor));

      service.calculateLengthCountAssemblyPriceLabor(1, 1, []);

      expect(assemblyTakeoffService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledWith(1, 1, []);
    });
  });
});
