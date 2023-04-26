import { Injectable } from '@angular/core';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SignalRService {
  constructor() {}

  submitBomFileToSignalR(bom: any) {
    setTimeout(() => {
      return of('a');
    }, 500);
  }
}
