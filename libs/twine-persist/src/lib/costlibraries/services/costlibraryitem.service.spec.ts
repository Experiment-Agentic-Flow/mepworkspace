import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"

import { CostLibraryItemService } from './costlibraryitem.service';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '../../config/models/TwinePersistConfig';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';

const config: TwinePersistConfig = <any>{costLibraryURI : 'https://dev-costlibraryTest'};

xdescribe(CostLibraryItemService.name, () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientModule, HttpClientTestingModule],
    providers: [{ provide: TwinePersistConfigService, useFactory: () => config }]
  }));

  it('should be created', () => {
    const service: CostLibraryItemService = TestBed.get(CostLibraryItemService);
    expect(service).toBeTruthy();
  });

  it('should check checkWbsIsInUse', () => {
    const service: CostLibraryItemService = TestBed.get(CostLibraryItemService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    const costLibraryURI = `${config.costLibraryURI}/items/CheckWbsIsInUse`;

    let results = [];
    let data = <any>['1', '2'];
    service.checkWbsIsInUse(data).subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(costLibraryURI, data);
    testRequest.flush({ inUse: false });

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].isUse).toBeFalsy();

    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(costLibraryURI);
  });
});
