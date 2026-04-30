import { TestBed } from '@angular/core/testing';
import { of, take } from 'rxjs';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { ContentListManagementApiService } from './content-list-management-api.service';
import { ContentListFacade } from '../+state/list/content-list.facade';
import { ContextFacade } from '../+state/context/context.facade';
import { signal } from '@angular/core';
import { ContentListManagementService } from '../services/content-list-management.service';

describe('ContentListManagementApiService', () => {
  let service: ContentListManagementApiService;
  let contentListFacade: ContentListFacade;
  let contextFacade: ContextFacade;
  let contentListManagementService: ContentListManagementService;

  const selectedList = { id: '1' } as ContentList;
  const lists = [{ id: '1' } as ContentList] as ContentList[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ContentListManagementApiService,
        {
          provide: ContentListFacade,
          useValue: {
            selectedList: signal(selectedList),
            lists: signal(lists),
            listsLoaded: signal(true),
          },
        },
        {
          provide: ContextFacade,
          useValue: {
            showOrderedContent: jest.fn(),
          },
        },
        {
          provide: ContentListManagementService,
          useValue: {
            loadListItems: jest.fn().mockReturnValue(of([])),
          },
        },
      ],
    });

    service = TestBed.inject(ContentListManagementApiService);
    contentListFacade = TestBed.inject(ContentListFacade);
    contextFacade = TestBed.inject(ContextFacade);
    contentListManagementService = TestBed.inject(ContentListManagementService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have selectedList$ observable', () => {
    service.selectedList$.pipe(take(1)).subscribe((list) => expect(list).toEqual(selectedList));
  });

  it('should have lists$ observable', () => {
    service.lists$.pipe(take(1)).subscribe((currentLists) => expect(currentLists).toEqual(lists));
  });

  it('should have listsLoaded', () => {
    expect(service.listsLoaded).toEqual(contentListFacade.listsLoaded);
  });

  it('should call showOrderedContent from context facade', () => {
    service.showOrderedContent();
    expect(contextFacade.showOrderedContent).toHaveBeenCalled();
  });

  it('should call loadListItems from content list management service', () => {
    service.loadListItems('list-1', ['source-a'], 'description').subscribe();

    expect(contentListManagementService.loadListItems).toHaveBeenCalledWith('list-1', ['source-a'], 'description');
  });

  it('should call loadListItems with default empty source filters and undefined orderBy when are not provided', () => {
    service.loadListItems('list-1').subscribe();

    expect(contentListManagementService.loadListItems).toHaveBeenCalledWith('list-1', [], undefined);
  });
});
