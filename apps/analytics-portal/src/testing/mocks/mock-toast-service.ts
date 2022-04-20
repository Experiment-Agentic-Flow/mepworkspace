import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})

export class MockToastService {
  public error(message: string) { }

  public success(message: string) { }
}
