import { Injectable } from "@angular/core";
import { Observable, of } from "rxjs";
import { ContentListTreeItem } from "../models/content-list-tree-item";
import { Category } from "../models/category";

@Injectable({
  providedIn: 'root',
})
export class ContentListManagementService {
  constructor() {}

  loadContentListTreeItems(categories: Category[], parentId: string): Observable<ContentListTreeItem[]> {
    let contentListTreeItems: ContentListTreeItem[];
    if(categories[1].name === "Electrical") {
      contentListTreeItems = this.getElectricalContentListTreeItems();

      if(parentId === "") {
        contentListTreeItems = contentListTreeItems.filter((contentListTreeItem) => !contentListTreeItem.parentId);
      } else {
        contentListTreeItems = contentListTreeItems.filter((contentListTreeItem) => contentListTreeItem.parentId === parentId);
      }

    } else if(categories[1].name === "Mechanical" || categories[1].name === "HVAC") {
      contentListTreeItems = this.getMechanicalContentListTreeItems();

      if(parentId === "") {
        contentListTreeItems = contentListTreeItems.filter((contentListTreeItem) => !contentListTreeItem.parentId);
      } else {
        contentListTreeItems = contentListTreeItems.filter((contentListTreeItem) => contentListTreeItem.parentId === parentId);
      }
    }

    return of(contentListTreeItems);
  }

  private getMechanicalContentListTreeItems(): ContentListTreeItem[] {
    const contentListTreeItemsMocked: ContentListTreeItem[] = [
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

      return contentListTreeItemsMocked;
  }

  private getElectricalContentListTreeItems(): ContentListTreeItem[] {
    const contentListTreeItemsMocked: ContentListTreeItem[] = [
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

      return contentListTreeItemsMocked;
  }
}
