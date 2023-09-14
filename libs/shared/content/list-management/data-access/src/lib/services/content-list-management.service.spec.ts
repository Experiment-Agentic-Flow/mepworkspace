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
});
