import { TestBed } from '@angular/core/testing';
import { of, take } from 'rxjs';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { ContentListManagementApiService } from './content-list-management-api.service';
import { ContentListFacade } from '../+state/list/content-list.facade';
import { ContextFacade } from '../+state/context/context.facade';
import { signal } from '@angular/core';

describe('ContentListManagementApiService', () => {
  let service: ContentListManagementApiService;
  let contentListFacade: ContentListFacade;
  let contextFacade: ContextFacade;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ContentListManagementApiService,
        {
          provide: ContentListFacade,
          useValue: {
            selectedList$: of({ id: '1' } as ContentList),
            lists$: of([{ id: '1' } as ContentList] as ContentList[]),
            listsLoaded$: signal(true),
          },
        },
        {
          provide: ContextFacade,
          useValue: {
            showOrderedContent: jest.fn(),
          },
        },
      ],
    });

    service = TestBed.inject(ContentListManagementApiService);
    contentListFacade = TestBed.inject(ContentListFacade);
    contextFacade = TestBed.inject(ContextFacade);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have selectedList$ observable', () => {
    service.selectedList$.pipe(take(1)).subscribe((list) => expect(list).toEqual(contentListFacade.selectedList()));
  });

  it('should have lists$ observable', () => {
    service.lists$.pipe(take(1)).subscribe((lists) => expect(lists).toEqual(contentListFacade.lists()));
  });

  it('should have listsLoaded', () => {
    expect(service.listsLoaded).toEqual(contentListFacade.listsLoaded);
  });

  it('should call showOrderedContent from context facade', () => {
    service.showOrderedContent();
    expect(contextFacade.showOrderedContent).toHaveBeenCalled();
  });
});
