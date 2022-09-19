import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class AssemblyBuilderService {
  private restoreFolderTreeSelectionSubject = new BehaviorSubject<boolean>(false);
  private restoreAssembliesSelectionSubject = new BehaviorSubject<boolean>(false);

  restoreFolderTreeSelection$ = this.restoreFolderTreeSelectionSubject.asObservable();
  restoreFolderTreeSelection(status: boolean) {
    this.restoreFolderTreeSelectionSubject.next(status);
  }

  restoreAssembliesSelection$ = this.restoreAssembliesSelectionSubject.asObservable();
  restoreAssembliesSelection(status: boolean) {
    this.restoreAssembliesSelectionSubject.next(status);
  }
}
