import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { Model3D } from '@hcworkspace/livecount/models/model';

@Injectable({
  providedIn: 'root',
})
export class ModelActionsService {
  private readonly addVersionSubject = new Subject<Model3D>();
  private readonly updateVersionSubject = new Subject<Model3D>();

  public readonly addVersionClicked$ = this.addVersionSubject.asObservable();
  public readonly updateVersionClicked$ = this.updateVersionSubject.asObservable();

  public triggerAddVersion(model: Model3D): void {
    this.addVersionSubject.next(model);
  }

  public triggerUpdateVersion(model: Model3D): void {
    this.updateVersionSubject.next(model);
  }
}
