export interface ItemManagerObject {
  id: string; //unique
  name: string;
  parentId: string;
}

export class ItemManagerViewModel implements ItemManagerObject {
  id: string;  
  name: string;
  parentId: string;
}

export class FolderViewModel extends ItemManagerViewModel {
  
}

export class ItemListViewModel extends ItemManagerViewModel {

}