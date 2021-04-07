import { TestBed, waitForAsync } from '@angular/core/testing';
import { EMPTY, Subject } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { GroupPickerService } from './grouping.service';

describe('Grouping Service', () => {
  const stateServiceStub = {
    selectedEstimateId$: EMPTY,
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [],
        declarations: [],
        providers: [
          { provide: StateService, useFactory: () => stateServiceStub },
        ],
      });
    })
  );

  it('should create', () => {
    const fixture = TestBed.inject(GroupPickerService);
    expect(fixture).toBeTruthy();
  });

  it('should emit the added the groups as a new array of groups', () => {
    const subject = TestBed.inject(GroupPickerService);
    const addedGroups = [{ id: 'group-id', name: 'group-name' }];
    subject.addGroups(addedGroups);

    let emittedGroups;
    subject.allGroups$.subscribe((groups) => (emittedGroups = groups));

    expect(emittedGroups).toEqual([{ id: 'group-id', name: 'group-name' }]);
    expect(emittedGroups).not.toBe(addedGroups);
  });

  it('should emit added groups ordered by name', () => {
    const subject = TestBed.inject(GroupPickerService);
    const addedGroups = [
      { id: 'group-id-26', name: 'group-name-z' },
      { id: 'group-id-1', name: 'group-name-a' },
      { id: 'group-id-10', name: 'group-name-j' },
    ];
    subject.addGroups(addedGroups);

    let emittedGroups;
    subject.allGroups$.subscribe((groups) => (emittedGroups = groups));

    expect(emittedGroups).toEqual([
      { id: 'group-id-1', name: 'group-name-a' },
      { id: 'group-id-10', name: 'group-name-j' },
      { id: 'group-id-26', name: 'group-name-z' },
    ]);
  });

  it('should emit the selected groups ids as a new array of ids', () => {
    const subject = TestBed.inject(GroupPickerService);
    const selectedGroups = ['group-id'];

    subject.setSelectedGroups(selectedGroups);

    let emittedGroups;
    subject.selectedGroupIds$.subscribe((groups) => (emittedGroups = groups));

    expect(emittedGroups).toEqual(['group-id']);
    expect(emittedGroups).not.toBe(selectedGroups);
  });

  it('should reset selected group ids', () => {
    const stateService = TestBed.inject(StateService);
    const selectedEstimateId = new Subject<string>();
    stateService.selectedEstimateId$ = selectedEstimateId.asObservable();

    const subject = TestBed.inject(GroupPickerService);
    const selectedGroups = ['group-id'];

    //act
    const emittedGroups = [];
    subject.selectedGroupIds$.subscribe((groups) => (emittedGroups.push(groups)));        
    subject.setSelectedGroups(selectedGroups);
    selectedEstimateId.next("new-estimate-id");

    //assert
    expect(emittedGroups[1]).toEqual(['group-id']);
    expect(emittedGroups[2]).toEqual([]);
  });
});
