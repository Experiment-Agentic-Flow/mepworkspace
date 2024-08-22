import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SearchService } from '../services/search.service';
import { MockModule } from 'ng-mocks';
import { Vendorweb3dSearchDataAccessModule } from "@hcworkspace/vendorweb3d/search/data-access";

describe('SearchService', () => {
  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        MockModule(Vendorweb3dSearchDataAccessModule),
      ],
      providers: [
        SearchService,
      ],
    });
  });

  it('should be created', () => {
    const searchService: SearchService = TestBed.inject(SearchService);
    expect(searchService).toBeTruthy();
  });
});