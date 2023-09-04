import { TestBed } from '@angular/core/testing';
import { ContentListManagementService } from './content-list-management.service';

describe('ContentListManagementService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ContentListManagementService],
    });
  });

  it('should be created', () => {
    const contentListManagementService: ContentListManagementService = TestBed.inject(ContentListManagementService);
    expect(contentListManagementService).toBeTruthy();
  });

  describe('loadContentListTreeItems', () => {
    it('should get content list tree items for Mechanical Industry', () => {
      const contentListManagementService: ContentListManagementService = TestBed.inject(ContentListManagementService);

      const result = [];
      contentListManagementService
        .loadContentListTreeItems([{ id: 'mechanicalId', name: 'Mechanical' }])
        .subscribe((res) => result.push(res));

      expect(result[0].length).toEqual(8);
    });
  });

  it('should get content list tree items for Electrical Industry', () => {
    const contentListManagementService: ContentListManagementService = TestBed.inject(ContentListManagementService);

    const result = [];
    contentListManagementService
      .loadContentListTreeItems([{ id: 'electricalId', name: 'Electrical' }])
      .subscribe((res) => result.push(res));

    expect(result[0].length).toEqual(8);
  });
});
