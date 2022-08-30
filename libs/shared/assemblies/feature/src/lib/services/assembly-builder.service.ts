import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class AssemblyBuilderService {
  private restoreFolderTreeSelectionSubject = new BehaviorSubject<boolean>(false);
  restoreFolderTreeSelection$ = this.restoreFolderTreeSelectionSubject.asObservable();

  needToRestoreFolderTreeSelection(status: boolean) {
    this.restoreFolderTreeSelectionSubject.next(status);
  }

  private restoreAssembliesSelectionSubject = new BehaviorSubject<boolean>(false);
  restoreAssembliesSelection$ = this.restoreAssembliesSelectionSubject.asObservable();

  needToRestoreAssembliesSelection(status: boolean) {
    this.restoreAssembliesSelectionSubject.next(status);
  }
}
