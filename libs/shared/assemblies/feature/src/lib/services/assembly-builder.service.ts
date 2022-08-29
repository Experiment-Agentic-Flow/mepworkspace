import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class AssemblyBuilderService {
  private assemblyBuilderCloseStatusSubject = new BehaviorSubject<boolean>(false);
  assemblyBuilderCloseStatus$ = this.assemblyBuilderCloseStatusSubject.asObservable();

  closeAssemblyBuilder(status: boolean) {
    this.assemblyBuilderCloseStatusSubject.next(status);
  }
}
