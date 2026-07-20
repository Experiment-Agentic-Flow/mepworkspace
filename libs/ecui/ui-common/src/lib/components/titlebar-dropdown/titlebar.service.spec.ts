import { TestBed } from '@angular/core/testing';
import { NameAndId } from '@hcworkspace/ecui/utils-common-model';
import { TitleBarMode, TitleBarService } from './titlebar.service';

describe('TitleBarService', () => {
  let subject: TitleBarService;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({});
    subject = TestBed.inject(TitleBarService);
  });

  describe('general', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(subject).toBeTruthy();
      subject.setTitleBarItem(undefined);
      subject.setAllTitleBarItems([]);
      subject.selectTitleBarItem('1');
      subject.updateTitleBarItemName('1', 'name');
      subject.titleBarMode = TitleBarMode.Estimate;
      subject.clear();
      expect(subject.titleBarMode).toBe(TitleBarMode.None);
    });
  });

  describe('setTitleBarItem', () => {
    it('should emit the provided item when setTitleBarItem is called', () => {
      const item: NameAndId = { id: '1', name: 'Test Item' };
      let emitted: NameAndId;
      subject.titleBarItem$.subscribe((value) => (emitted = value));

      subject.setTitleBarItem(item);

      expect(emitted).toEqual(item);
    });

    it('should emit undefined when setTitleBarItem is called with undefined', () => {
      subject.setTitleBarItem({ id: '1', name: 'Pre-existing' });
      let emitted: NameAndId = { id: 'sentinel', name: 'sentinel' };
      subject.titleBarItem$.subscribe((value) => (emitted = value));

      subject.setTitleBarItem(undefined);

      expect(emitted).toBeUndefined();
    });
  });

  describe('setAllTitleBarItems', () => {
    it('should emit the provided list when setAllTitleBarItems is called', () => {
      const items: NameAndId[] = [
        { id: '1', name: 'Item 1' },
        { id: '2', name: 'Item 2' },
      ];
      let emitted: NameAndId[];
      subject.allTitleBarItems$.subscribe((value) => (emitted = value));

      subject.setAllTitleBarItems(items);

      expect(emitted).toEqual(items);
    });

    it('should emit an empty array when setAllTitleBarItems is called with an empty array', () => {
      let emitted: NameAndId[];
      subject.allTitleBarItems$.subscribe((value) => (emitted = value));

      subject.setAllTitleBarItems([]);

      expect(emitted).toEqual([]);
    });
  });

  describe('selectTitleBarItem', () => {
    it('should emit the given id when selectTitleBarItem is called', () => {
      let emittedId: string;
      subject.selectedId$.subscribe((value) => (emittedId = value));

      subject.selectTitleBarItem('42');

      expect(emittedId).toBe('42');
    });
  });

  describe('updateTitleBarItemName', () => {
    it('should emit an object with the given id and name when updateTitleBarItemName is called', () => {
      let emitted: NameAndId;
      subject.titleBarItemName$.subscribe((value) => (emitted = value));

      subject.updateTitleBarItemName('5', 'Updated Name');

      expect(emitted).toEqual({ id: '5', name: 'Updated Name' });
    });
  });

  describe('setTitleBarMode', () => {
    it('should update titleBarMode when setTitleBarMode is called', () => {
      subject.setTitleBarMode(TitleBarMode.Estimate);

      expect(subject.titleBarMode).toBe(TitleBarMode.Estimate);
    });

    it('should default titleBarMode to None before any setTitleBarMode call', () => {
      expect(subject.titleBarMode).toBe(TitleBarMode.None);
    });
  });

  describe('clear', () => {
    it('should reset titleBarMode to None when clear is called', () => {
      subject.setTitleBarMode(TitleBarMode.Estimate);

      subject.clear();

      expect(subject.titleBarMode).toBe(TitleBarMode.None);
    });

    it('should emit undefined for titleBarItem$ when clear is called', () => {
      subject.setTitleBarItem({ id: '1', name: 'Test' });
      let emitted: NameAndId = { id: 'sentinel', name: 'sentinel' };
      subject.titleBarItem$.subscribe((value) => (emitted = value));

      subject.clear();

      expect(emitted).toBeUndefined();
    });
  });
});
