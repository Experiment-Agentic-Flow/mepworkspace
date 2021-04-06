import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
interface GroupInfo {
  id: string; 
  name: string
};

@Injectable({
  providedIn: 'root',
})
export class GroupPickerService {
  private selectedGroupsSubject = new BehaviorSubject<string[]>([]);
  private allGroupsSubject = new BehaviorSubject<GroupInfo[]>([]);
  selectedGroupIds$: Observable<string[]>
  allGroups$: Observable<GroupInfo[]>
  
  constructor(private stateService: StateService) {
    this.selectedGroupIds$ = this.selectedGroupsSubject.asObservable();

    this.allGroups$ = this.allGroupsSubject.asObservable().pipe(
      map(groups => groups.sort((a, b) => (a.name > b.name ? 1 : -1)))
    )

    this.stateService.selectedEstimateId$.subscribe((estimateId) => { 
      this.setSelectedGroups([]);
    });
  }

  addGroups(groups: { id: string, name: string}[]) {
    this.allGroupsSubject.next([...groups]);
  }

  setSelectedGroups(groupsIds: string[]) {
    this.selectedGroupsSubject.next([...groupsIds]);
  }
}
