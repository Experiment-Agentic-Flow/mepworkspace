import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { ListManagementSearchAdapterFactory } from './list-management-search-adapter.factory';
import { ContentListManagementService } from '../services/content-list-management.service';
import { ListManagementSearchAdapter } from './list-management-search.adapter';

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

    const adapterA = subject.createAdapter([], []);
    const adapterB = subject.createAdapter([], []);

    expect(adapterA).not.toBe(adapterB);
  });

  it('should provide a search adapter with the specified list categories', () => {
    const subject = TestBed.inject(ListManagementSearchAdapterFactory);
    const contentListManagementService = TestBed.inject(ContentListManagementService);

    const listCategories = ['listA', 'listB'];
    const sourceFilters = ['source-1', 'source-2'];
    const adapter = subject.createAdapter(listCategories, sourceFilters);

    expect(adapter).toEqual(
      new ListManagementSearchAdapter(contentListManagementService, listCategories, sourceFilters, [])
    );
  });

  it('should provide a search adapter with the search fields', () => {
    const subject = TestBed.inject(ListManagementSearchAdapterFactory);
    const contentListManagementService = TestBed.inject(ContentListManagementService);

    const listCategories = ['listA', 'listB'];
    const sourceFilters = ['source-1', 'source-2'];
    const searchFields = ['fieldA', 'fieldB'];
    const adapter = subject.createAdapter(listCategories, sourceFilters, searchFields);

    expect(adapter).toEqual(
      new ListManagementSearchAdapter(
        contentListManagementService,
        listCategories,
        sourceFilters,
        searchFields,
      )
    );
  });

  it('should provide a search adapter with the order key', () => {
    const subject = TestBed.inject(ListManagementSearchAdapterFactory);
    const contentListManagementService = TestBed.inject(ContentListManagementService);

    const listCategories = ['listA', 'listB'];
    const sourceFilters = ['source-1', 'source-2'];
    const searchFields = ['fieldA', 'fieldB'];
    const orderKey = 'orderKey';
    const adapter = subject.createAdapter(listCategories, sourceFilters, searchFields, orderKey);

    expect(adapter).toEqual(
      new ListManagementSearchAdapter(
        contentListManagementService,
        listCategories,
        sourceFilters,
        searchFields,
        orderKey
      )
    );
  });

  it('should provide a search adapter with the entity id', () => {
    const subject = TestBed.inject(ListManagementSearchAdapterFactory);
    const contentListManagementService = TestBed.inject(ContentListManagementService);

    const listCategories = ['listA', 'listB'];
    const sourceFilters = ['source-1', 'source-2'];
    const searchFields = ['fieldA', 'fieldB'];
    const orderKey = 'orderKey';
    const entityId = 'entity123';
    const adapter = subject.createAdapter(listCategories, sourceFilters, searchFields, orderKey, entityId);

    expect(adapter).toEqual(
      new ListManagementSearchAdapter(
        contentListManagementService,
        listCategories,
        sourceFilters,
        searchFields,
        orderKey,
        entityId
      )
    );
  });
});
