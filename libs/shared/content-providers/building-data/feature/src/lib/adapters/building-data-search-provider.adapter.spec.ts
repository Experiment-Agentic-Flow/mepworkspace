import { TestBed } from "@angular/core/testing";
import { SearchParams } from "@hcworkspace/shared/content-search/data-access";
import { BuildingDataSearchProvider } from "./building-data-search-provider.adapter";

describe('BuildingDataSearchProvider', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [BuildingDataSearchProvider]
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(BuildingDataSearchProvider);
    expect(subject).toBeDefined();
  });

  it('should return search results', () => {
    const subject = TestBed.inject(BuildingDataSearchProvider);

    const emits = [];
    subject.runSearchQuery(<SearchParams>{}).subscribe(results => emits.push(results));

    expect(emits[0]).toEqual([]);
  })
});
