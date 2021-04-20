import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DirectCostsConfig } from '../config/direct-costs.config';
import { DirectCostsLoadService } from './direct-costs-load.service';
import * as $ from 'jquery';
import { DirectCostsService } from './direct-costs.service';

describe('DirectCostsService', () => {
  const config: DirectCostsConfig = <any>{};
  beforeEach(() => {
    const directCostsLoadServiceStub: DirectCostsLoadService = <any>{
      getLoadFunction() {},
    };
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DirectCostsService,
        { provide: DirectCostsConfig, useFactory: () => config },
        { provide: DirectCostsLoadService, useFactory: () => directCostsLoadServiceStub },
      ],
    });
  });

  it('should be created', () => {
    const service: DirectCostsService = TestBed.inject(DirectCostsService);
    expect(service).toBeTruthy();
  });

  it('loadItems should check the value of the data source', () => {
    const directCostsLoadService = TestBed.inject(DirectCostsLoadService);

    spyOn(directCostsLoadService, 'getLoadFunction').and.returnValue(() => {
      const deferred = $.Deferred();
      const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
        deferred.resolve(value)
      );

      return deferred.promise();
    });

    const service: DirectCostsService = TestBed.inject(DirectCostsService);
    const result = service.loadItems(null, 'test');

    expect(result).toBeDefined();
    expect(result.key()).toEqual('id');
    result.load().done((result) => expect(result[0].id).toEqual(123));
  });

  it('loadItems should not set loadFunction when is undefined', () => {
    const directCostsLoadService = TestBed.inject(DirectCostsLoadService);

    spyOn(directCostsLoadService, 'getLoadFunction').and.returnValue(undefined);

    const service: DirectCostsService = TestBed.inject(DirectCostsService);
    const result = service.loadItems(null, 'test');

    expect(result).toBeDefined();

    result.load().done((result) => expect(result).toBeUndefined());
  });
});
