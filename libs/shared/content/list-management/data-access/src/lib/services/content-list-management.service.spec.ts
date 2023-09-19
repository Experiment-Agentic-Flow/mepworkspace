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

  describe('loadContentLists', () => {
    [['Mechanical'], ['Electrical'], ['HVAC']].forEach((categories) => {
      it('should get content lists for selected Industry', () => {
        const contentListManagementService: ContentListManagementService = TestBed.inject(ContentListManagementService);

        const result = [];
        contentListManagementService.loadContentLists(categories).subscribe((res) => result.push(res));

        expect(result[0].length).toEqual(8);
      });
    });
  });

  describe('loadListItems', () => {
    ['7', '72'].forEach((contentListId) => {
      it('should get items for selected content list id', () => {
        const contentListManagementService: ContentListManagementService = TestBed.inject(ContentListManagementService);

        const result = [];
        contentListManagementService.loadItems(contentListId).subscribe((res) => result.push(res));

        expect(result[0].length).toEqual(1);
      });
    });

    it('should get empty list for selected content list with no items', () => {
      const contentListManagementService: ContentListManagementService = TestBed.inject(ContentListManagementService);

      const result = [];
      contentListManagementService.loadItems(undefined).subscribe((res) => result.push(res));

      expect(result[0].length).toEqual(0);
    });
  });
});
