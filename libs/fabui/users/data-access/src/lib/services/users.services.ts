import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { User } from '../+state/users.models';
import { UsersDataAccessConfig } from '../config/users.config';

@Injectable({
    providedIn: 'root'
})
export class UsersService {

  private readonly httpClient = inject(HttpClient);
  private readonly env = inject(UsersDataAccessConfig);

  getUsers(): Observable<User[]> {
    return this.httpClient.get<User[]>(`${this.env.apiUrl}/users`);
  }

}
