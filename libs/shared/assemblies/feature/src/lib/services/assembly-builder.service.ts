import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class AssemblyBuilderService {
  private closeAssemblyBuilderSubject = new Subject<boolean>();
  closeAssemblyBuilder$ = this.closeAssemblyBuilderSubject.asObservable();

  closeAssemblyBuilder(state: boolean) {
    this.closeAssemblyBuilderSubject.next(state);
  }
}
