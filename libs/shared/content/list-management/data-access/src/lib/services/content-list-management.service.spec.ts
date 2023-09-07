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
    [
      [{ id: 'mechanicalId', name: 'Mechanical' }],
      [{ id: 'electricalId', name: 'Electrical' }],
      [{ id: 'hvacId', name: 'HVAC' }],
    ].forEach((categories) => {
      it('should get content list tree items for selected Industry', () => {
        const contentListManagementService: ContentListManagementService = TestBed.inject(ContentListManagementService);

        const result = [];
        contentListManagementService.loadContentListTreeItems(categories).subscribe((res) => result.push(res));

        expect(result[0].length).toEqual(8);
      });
    });
  });
});
