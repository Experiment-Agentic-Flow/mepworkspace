import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AssembliesService {
  public isAssemblyItemsGridUpdated = new BehaviorSubject<boolean>(false);
}
