import { TestBed, waitForAsync } from '@angular/core/testing';
import { GroupPickerService } from './grouping.service';

describe('Grouping Service', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [],
        declarations: [],
        providers: [],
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
});
