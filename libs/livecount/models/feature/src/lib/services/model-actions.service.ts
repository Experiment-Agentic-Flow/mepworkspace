import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { Model3D } from '@hcworkspace/livecount/models/model';

@Injectable({
  providedIn: 'root',
})
export class ModelActionsService {
  private readonly addVersionSubject = new Subject<Model3D>();

  public readonly addVersionClicked$ = this.addVersionSubject.asObservable();

  public triggerAddVersion(model: Model3D): void {
    this.addVersionSubject.next(model);
  }
}
