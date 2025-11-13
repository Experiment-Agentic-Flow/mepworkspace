import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { MOCK_PROJECTS, MOCK_WORKERS, MOCK_TASKS } from '../mock-database.data';
import { Project } from '../models/project.model';
import { User } from '../models/user.model';
import { Task } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class DataAccessService {
  getSampleStrings(): Observable<string[]> {
    // Simulate API call
    return of(['Alpha', 'Bravo', 'Charlie']);
  }

  getProjects(): Observable<Project[]> {
    // Simulate API call with slight delay
    return of(MOCK_PROJECTS).pipe(delay(300));
  }

  getUsers(): Observable<User[]> {
    // Map workers to users format
    const users: User[] = MOCK_WORKERS.map(worker => ({
      id: worker.id,
      name: worker.name,
      email: worker.email,
      role: worker.role
    }));
    return of(users).pipe(delay(300));
  }

  getTasks(): Observable<Task[]> {
    return of(MOCK_TASKS).pipe(delay(300));
  }
}
