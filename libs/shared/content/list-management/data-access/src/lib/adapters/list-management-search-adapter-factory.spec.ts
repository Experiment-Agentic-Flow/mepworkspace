import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { ListManagementSearchAdapterFactory } from './list-management-search-adapter.factory';
import { ContentListManagementService } from '../services/content-list-management.service';
import { ListManagementSearchAdapter } from './list-management-search.adapter';
import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';

describe('ListManagementSearchAdapterFactory', () => {
  beforeEach(() => {
    const contentListManagementServiceStub = MockService(ContentListManagementService);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ListManagementSearchAdapterFactory,
        { provide: ContentListManagementService, useFactory: () => contentListManagementServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(ListManagementSearchAdapterFactory);
    expect(subject).toBeDefined();
  });

  it('should provide a new search adapter instance', () => {
    const subject = TestBed.inject(ListManagementSearchAdapterFactory);

    const adapterA = subject.createAdapter([], (listItem: ContentListItem) => {});
    const adapterB = subject.createAdapter([], (listItem: ContentListItem) => {});

    expect(adapterA).not.toBe(adapterB);
  });

  it('should provide a search adapter with the specified list categories', () => {
    const subject = TestBed.inject(ListManagementSearchAdapterFactory);
    const contentListManagementService = TestBed.inject(ContentListManagementService);
    const listItemResolver = (listItem: ContentListItem) => {};

    const listCategories = ['listA', 'listB'];
    const adapter = subject.createAdapter(listCategories, listItemResolver);

    expect(adapter).toEqual(
      new ListManagementSearchAdapter(contentListManagementService, listCategories, listItemResolver)
    );
  });
});
