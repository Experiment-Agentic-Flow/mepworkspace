import { TestBed } from '@angular/core/testing';
import { LuckinsContentSearchService } from './luckins-content-search.service';
import { LuckinsSearchService } from '@hcworkspace/luckinsmodule';

describe('LuckinsContentSearchService', () => {
  const luckinsSearchServiceStub = <any>{
    getContentData() {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LuckinsContentSearchService,
        { provide: LuckinsSearchService, useFactory: () => luckinsSearchServiceStub }
      ]
    });
  });

  it('should create', () => {
    const subject = TestBed.get(LuckinsContentSearchService);
    expect(subject).toBeDefined();
  });

  it('should call luckins getContentData', () => {
    const subject = TestBed.get(LuckinsContentSearchService) as LuckinsContentSearchService;
    const mockLuckinsSearchService = TestBed.get(LuckinsSearchService) as LuckinsSearchService;

    mockLuckinsSearchService.getContentData = jasmine.createSpy('getContentData');
    subject.search({ searchTerm: 'searchTerm' });

    expect(mockLuckinsSearchService.getContentData).toHaveBeenCalledWith({ searchWords: 'searchTerm' });
  });
});
