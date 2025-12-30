import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { Employee } from '../+state/employees.models';
import { EmployeesDataAccessConfig } from '../config/employees.config';

@Injectable({
    providedIn: 'root'
})
export class EmployeesService {

  private readonly httpClient = inject(HttpClient);
  private readonly env = inject(EmployeesDataAccessConfig);

  getEmployees(): Observable<Employee[]> {
    return this.httpClient.get<Employee[]>(`${this.env.apiUrl}/employees`);
  }

}
