import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class LabEqService {
    private createRateTableClicked: BehaviorSubject<boolean> = new BehaviorSubject(false);
    private _isCreateRateTableClicked$ = this.createRateTableClicked.asObservable();
    get isCreateRateTableClicked$() { return this._isCreateRateTableClicked$ }

    createRateTableSelected(value) {
        this.createRateTableClicked.next(value);
      }

}