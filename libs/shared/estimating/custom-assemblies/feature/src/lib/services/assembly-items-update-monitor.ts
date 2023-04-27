import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AssemblyItemsUpdateMonitor {
  public saveAssemblyItemsGridData = new BehaviorSubject<boolean>(false);
}
