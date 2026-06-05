import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AssemblyTakeoffService } from '../services/assembly-takeoff.service';
import { AssembliesTakeoffApiService } from './assemblies-takeoff-api.service';
import { AssemblyView, AssemblyViewComponent, AssemblyViewHeader } from '@hcworkspace/hcui/takeoff/assemblies/model';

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

  describe('getAssembly', () => {
    it('should call the getAssembly from the assemblyTakeoffService service', () => {
      jest.spyOn(assemblyTakeoffService, 'getAssembly').mockReturnValue(
        of({
          header: {
            id: 'line-id',
            estimateId: 'estimateId',
            itemId: 'assembly-id',
            catalog: 'catalog',
            description: 'description',
            assemblyType: AssemblyType.Count,
            measureType: ItemMeasureType.Count,
          } as AssemblyViewHeader,
          components: [] as AssemblyViewComponent[],
        } as AssemblyView)
      );

      service.getAssembly('estimateId', 'id');

      expect(assemblyTakeoffService.getAssembly).toHaveBeenCalledWith('estimateId', 'id');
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
