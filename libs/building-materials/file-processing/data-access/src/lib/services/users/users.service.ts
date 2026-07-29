import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { User } from '@hcworkspace/building-materials/file-processing/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private readonly httpClient = inject(HttpClient);
  private readonly baseUri = inject(CONTENT_BASE_URI);

  getUsers(): Observable<User[]> {
    return this.httpClient.get<User[]>(`${this.baseUri}/Users`);
  }
}
