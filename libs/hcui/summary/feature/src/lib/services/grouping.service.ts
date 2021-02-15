import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';

interface GroupState {
  id: string; 
  name: string, 
  isSelected: boolean 
};

@Injectable({
  providedIn: 'root',
})
export class GroupingService {
  private selectedGroupsSubject = new BehaviorSubject<GroupState[]>([]);
  private allGroupsSubject = new BehaviorSubject<GroupState[]>([]);
  private groups: GroupState[] = [];
  selectedGroups$;
  allGroups$;
  
  constructor() {
    this.selectedGroups$ = this.selectedGroupsSubject.asObservable().pipe(
      map(groups => groups
        .filter(group => group.isSelected)
        .map(group => group.id)
      )
    );

    this.allGroups$ = this.allGroupsSubject.asObservable().pipe(
      map(groups => groups.sort((a, b) => (a.name > b.name ? 1 : -1)))
    )
  }

  addGroup(key: string, name: string) {
    this.groups.push({ id: key, name: name, isSelected: false });
    this.allGroupsSubject.next(this.groups);
  }

  setSelectedGroups(groupsIds: string[]) {
    this.selectedGroupsSubject.next(this.groups.filter(group => group.isSelected == groupsIds.indexOf(group.id) >= 0));
  }
}
