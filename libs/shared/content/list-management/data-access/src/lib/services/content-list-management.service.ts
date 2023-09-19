import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { ContentList, ListItem } from '@hcworkspace/shared/content/list-management/model';

@Injectable()
export class ContentListManagementService {
  constructor() {}

  loadContentLists(categories: string[]): Observable<ContentList[]> {
    let contentLists: ContentList[];
    if (categories.includes(DiscriminatorIndustry.Electrical)) {
      contentLists = this.getElectricalContentLists();
    } else if (
      categories.includes(DiscriminatorIndustry.Mechanical) ||
      categories.includes(DiscriminatorIndustry.HVAC)
    ) {
      contentLists = this.getMechanicalContentLists();
    }
    return of(contentLists);
  }

  loadItems(contentListId: string): Observable<ListItem[]> {
    return of(this.getItems(contentListId));
  }

  private getMechanicalContentLists(): ContentList[] {
    const contentListsMocked: ContentList[] = [
      {
        id: '7',
        parentId: null,
        hasItems: true,
        name: 'AlexMechParent',
      },
      {
        id: '71',
        parentId: '7',
        hasItems: false,
        name: 'AlexMechChild1',
      },
      {
        id: '72',
        parentId: '7',
        hasItems: false,
        name: 'AlexMechChild2',
      },
      {
        id: '8',
        parentId: null,
        hasItems: true,
        name: 'DanutMechParent',
      },
      {
        id: '81',
        parentId: '8',
        hasItems: true,
        name: 'DanutMechChild1',
      },
      {
        id: '811',
        parentId: '81',
        hasItems: false,
        name: 'DanutChildChildMech21',
      },
      {
        id: '82',
        parentId: '8',
        hasItems: false,
        name: 'DanutMechChild2',
      },
      {
        id: '83',
        parentId: null,
        hasItems: false,
        name: 'SingleMechParent',
      },
    ];

    return contentListsMocked;
  }

  private getElectricalContentLists(): ContentList[] {
    const contentListsMocked: ContentList[] = [
      {
        id: '1',
        parentId: null,
        hasItems: true,
        name: 'AlexParent',
      },
      {
        id: '11',
        parentId: '1',
        hasItems: false,
        name: 'AlexChild1',
      },
      {
        id: '12',
        parentId: '1',
        hasItems: false,
        name: 'AlexChild2',
      },
      {
        id: '2',
        parentId: null,
        hasItems: true,
        name: 'DanutParent',
      },
      {
        id: '21',
        parentId: '2',
        hasItems: true,
        name: 'DanutChild1',
      },
      {
        id: '211',
        parentId: '21',
        hasItems: false,
        name: 'DanutChildChild21',
      },
      {
        id: '22',
        parentId: '2',
        hasItems: false,
        name: 'DanutChild2',
      },
      {
        id: '3',
        parentId: null,
        hasItems: false,
        name: 'SingleParent',
      },
    ];

    return contentListsMocked;
  }

  private getItems(contentListId: string): ListItem[] {
    const contentListItemsMocked: { [key: string]: ListItem[] } = { '7': [{ id: '123' }], '72': [{ id: '123' }] };
    return contentListId ? contentListItemsMocked[contentListId] : [];
  }
}
