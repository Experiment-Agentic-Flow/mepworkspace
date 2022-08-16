import { Region } from '@hcworkspace/data-models/estimate-models';
import { using } from 'jasmine-test-cases';
import { TestBed } from '@angular/core/testing';

import { HideSystemsService } from './hide-systems.service';
import { EMPTY, of } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';

describe('HideSystemsService', () => {
  let service: HideSystemsService;

  const estimatesFacadeStub = <any>{
    get selectedEstimate$() {
      return EMPTY;
    },
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        {
          provide: EstimatesFacade,
          useFactory: () => estimatesFacadeStub,
        },
      ],
    })
  );

  beforeEach(() => {
    service = TestBed.inject(HideSystemsService);
  });

  describe('checkHideSystems()', () => {
    using
      .cases(
        ['UK', null, 'Electrical', true],
        ['UK', 1, 'Electrical', true],
        ['UK', 2, 'Electrical', true],
        ['UK', null, 'Mechanical', true],
        ['UK', 1, 'Mechanical', true],
        ['UK', 2, 'Mechanical', true],
        ['CH', null, 'Electrical', true],
        ['CH', 1, 'Electrical', true],
        ['CH', 2, 'Electrical', true],
        ['CH', null, 'Mechanical', true],
        ['CH', 1, 'Mechanical', true],
        ['CH', 2, 'Mechanical', true],
        ['US', null, 'Electrical', true],
        ['US', 1, 'Electrical', true],
        ['US', 2, 'Electrical', true],
        ['US', null, 'Mechanical', false],
        ['US', 1, 'Mechanical', false],
        ['US', 2, 'Mechanical', true],
        ['CA', null, 'Electrical', true],
        ['CA', 1, 'Electrical', true],
        ['CA', 2, 'Electrical', true],
        ['CA', null, 'Mechanical', false],
        ['CA', 1, 'Mechanical', false],
        ['CA', 2, 'Mechanical', true]
      )
      .it(
        'should not hide systems (return false) if estimate is north american mechanical and not V2, otherwise should hide systems',
        (region: Region, version: number, industry: string, result: boolean) => {
          const mockEstimate = <any>{ region: region, industry: industry, version: version };
          const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
          spyOnProperty(estimatesFacade, 'selectedEstimate$').and.returnValue(of(mockEstimate));

          const emits = [];
          service.checkHideSystems().subscribe((res: boolean) => emits.push(res));

          expect(emits[0]).toEqual(result);
        }
      );

    it('should do nothing if selected estimate is falsy', () => {
      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(estimatesFacade, 'selectedEstimate$').and.returnValue(of(null));

      const emits = [];
      service.checkHideSystems().subscribe((res: boolean) => emits.push(res));

      expect(emits.length).toEqual(0);
    });
  });
});
