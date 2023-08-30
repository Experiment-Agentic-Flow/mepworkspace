import { Injectable } from "@angular/core";
import { Observable, of } from "rxjs";
import { FavoritesFolder } from "../models/favorites-folder";

@Injectable({
  providedIn: 'root',
})
export class FavoriteListsService {
  constructor() {}

  loadFolders(activeIndustry: string): Observable<FavoritesFolder[]> {
    let foldersToBeReturned: FavoritesFolder[];
    if(activeIndustry === "Electrical") {
        foldersToBeReturned = this.getElectricalFolders();
    } else if(activeIndustry === "Mechanical") {
        foldersToBeReturned = this.getMechanicalFolders();
    }

    return of(foldersToBeReturned);
  }

  private getMechanicalFolders(): FavoritesFolder[] {
    const foldersMocked: FavoritesFolder[] = [
        {
          id: '7',
          parentId: null,
          hasItems: true,
          path: null,
          folderName: 'AlexMechParent',
        },
        {
          id: '71',
          parentId: '7',
          hasItems: false,
          path: null,
          folderName: 'AlexMechChild1',
        },
        {
          id: '72',
          parentId: '7',
          hasItems: false,
          path: null,
          folderName: 'AlexMechChild2',
        },
        {
          id: '8',
          parentId: null,
          hasItems: true,
          path: null,
          folderName: 'DanutMechParent',
        },
        {
          id: '81',
          parentId: '8',
          hasItems: true,
          path: null,
          folderName: 'DanutMechChild1',
        },
        {
          id: '811',
          parentId: '81',
          hasItems: false,
          path: null,
          folderName: 'DanutChildChildMech21',
        },
        {
          id: '82',
          parentId: '8',
          hasItems: false,
          path: null,
          folderName: 'DanutMechChild2',
        },
        {
          id: '83',
          parentId: null,
          hasItems: false,
          path: null,
          folderName: 'SingleMechParent',
        },
      ];

      return foldersMocked;
  }

  private getElectricalFolders(): FavoritesFolder[] {
    const foldersMocked: FavoritesFolder[] = [
        {
          id: '1',
          parentId: null,
          hasItems: true,
          path: null,
          folderName: 'AlexParent',
        },
        {
          id: '11',
          parentId: '1',
          hasItems: false,
          path: null,
          folderName: 'AlexChild1',
        },
        {
          id: '12',
          parentId: '1',
          hasItems: false,
          path: null,
          folderName: 'AlexChild2',
        },
        {
          id: '2',
          parentId: null,
          hasItems: true,
          path: null,
          folderName: 'DanutParent',
        },
        {
          id: '21',
          parentId: '2',
          hasItems: true,
          path: null,
          folderName: 'DanutChild1',
        },
        {
          id: '211',
          parentId: '21',
          hasItems: false,
          path: null,
          folderName: 'DanutChildChild21',
        },
        {
          id: '22',
          parentId: '2',
          hasItems: false,
          path: null,
          folderName: 'DanutChild2',
        },
        {
          id: '3',
          parentId: null,
          hasItems: false,
          path: null,
          folderName: 'SingleParent',
        },
      ];

      return foldersMocked;
  }
}
