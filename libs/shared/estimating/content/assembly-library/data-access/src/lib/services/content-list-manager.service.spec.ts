import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ContentListManagerService } from './content-list-manager.service';
import { LIST_MANAGER_BASE_URI } from '@hcworkspace/shared/estimating/content/assembly-library/tokens';

describe('ContentListManagerService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ContentListManagerService,
        { provide: LIST_MANAGER_BASE_URI, useFactory: () => 'http://contentlistmanager.service' },
      ],
    });
  });

  it('should be created', () => {
    const contentListManagementService: ContentListManagerService = TestBed.inject(ContentListManagerService);
    expect(contentListManagementService).toBeTruthy();
  });

  describe('getItemsByIds', () => {
    it('should call the specified URI with selected items Ids', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGER_BASE_URI);

      const items = [
        {
          description: 'item-description',
          sourceIdentifier: 'item-id',
          itemProps: { prop: 'item-prop' },
          source: 'source',
          sourceName: 'source-name',
        },
        {
          description: 'item-description',
          sourceIdentifier: 'item-id',
          itemProps: { prop: 'item-prop' },
          source: 'source',
          sourceName: 'source-name',
        },
      ];

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagerService);
      const emits = [];
      subject.getItemsByIds(['itemId1', 'item2']).subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/items`);
      testRequest.flush(items);

      expect(testRequest.request.method).toEqual('POST');
      expect(emits[0]).toEqual(items);
    });
  });
});
