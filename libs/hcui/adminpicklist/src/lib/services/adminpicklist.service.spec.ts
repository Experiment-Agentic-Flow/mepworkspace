import { AdminPicklistService } from './adminpicklist.service';
import { TestBed } from '@angular/core/testing';
import { SystemViewModel } from '@hcworkspace/hcui/picklist/data-access';
import { PickListViewModel } from '../model/picklist-view.model';

describe('AdminPickListService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AdminPicklistService]
    });
  });

  describe('updateSystems', () => {
    it('should update appropriate systems', () => {
      const adminPicklistService = TestBed.inject(AdminPicklistService) as AdminPicklistService;

      const expected = [<SystemViewModel>{ id: '1' }, <SystemViewModel>{ id: '2' }];
      adminPicklistService.updateSystems(expected);

      const emits = [];
      adminPicklistService.systemsToUpdate$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(expected);
    });
  });

  describe('updateAllPicklists', () => {
    it('should update appropriate picklists', () => {
      const adminPicklistService = TestBed.inject(AdminPicklistService) as AdminPicklistService;

      const expected = [<PickListViewModel>{ id: '1' }, <PickListViewModel>{ id: '2' }];
      adminPicklistService.updateAllPicklists(expected);

      const emits = [];
      adminPicklistService.allPicklistsToUpdate$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(expected);
    });
  });

  describe('updatePicklist', () => {
    it('should update appropriate picklist', () => {
      const adminPicklistService = TestBed.inject(AdminPicklistService) as AdminPicklistService;

      const expected = <PickListViewModel>{ id: '1' };
      adminPicklistService.updatePicklist(expected);

      const emits = [];
      adminPicklistService.picklistToUpdate$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(expected);
    });
  });

  describe('deletePicklist', () => {
    it('should delete appropriate picklist', () => {
      const adminPicklistService = TestBed.inject(AdminPicklistService) as AdminPicklistService;

      const expected = <PickListViewModel>{ id: '1' };
      adminPicklistService.deletePicklist(expected);

      const emits = [];
      adminPicklistService.picklistToDelete$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(expected);
    });
  });

  describe('setPicklistNameIsUnique', () => {
    it('should set picklist name is unique or not', () => {
      const adminPicklistService = TestBed.inject(AdminPicklistService) as AdminPicklistService;

      const expected = true;
      adminPicklistService.setPicklistNameIsUnique(expected);

      const emits = [];
      adminPicklistService.picklistNameUnique$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(expected);
    });
  });

  describe('setPartsIsReordered', () => {
    it('should set parts are reordered or not', () => {
      const adminPicklistService = TestBed.inject(AdminPicklistService) as AdminPicklistService;

      const expected = true;
      adminPicklistService.setPartsIsReordered(expected);

      const emits = [];
      adminPicklistService.partsReordered$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(expected);
    });
  });

  describe('setPartCurdProgress', () => {
    it("should set part's curd operation in progress or not", () => {
      const adminPicklistService = TestBed.inject(AdminPicklistService) as AdminPicklistService;

      const expected = true;
      adminPicklistService.setPartCurdProgress(expected);

      const emits = [];
      adminPicklistService.partCurdInProgress$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(expected);
    });
  });

  describe('setPicklistsIsReordered', () => {
    it('should set picklists are reordered or not', () => {
      const adminPicklistService = TestBed.inject(AdminPicklistService) as AdminPicklistService;

      const expected = true;
      adminPicklistService.setPicklistsIsReordered(expected);

      const emits = [];
      adminPicklistService.picklistsReordered$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(expected);
    });
  });

  describe('setSystemsIsReordered', () => {
    it('should set systems are reordered or not', () => {
      const adminPicklistService = TestBed.inject(AdminPicklistService) as AdminPicklistService;

      const expected = true;
      adminPicklistService.setSystemsIsReordered(expected);

      const emits = [];
      adminPicklistService.systemsReordered$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(expected);
    });
  });

  describe('setPicklistsIsPublished', () => {
    it('should set picklists are published or not', () => {
      const adminPicklistService = TestBed.inject(AdminPicklistService) as AdminPicklistService;

      const expected = true;
      adminPicklistService.setPicklistsIsPublished(expected);

      const emits = [];
      adminPicklistService.picklistsPublished$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(expected);
    });
  });

  describe('setPicklistIsDeleted', () => {
    it('should set picklist are deleted or not', () => {
      const adminPicklistService = TestBed.inject(AdminPicklistService) as AdminPicklistService;

      const expected = true;
      adminPicklistService.setPicklistIsDeleted(expected);

      const emits = [];
      adminPicklistService.picklistDeleted$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(expected);
    });
  });

  describe('setPicklistsIsRevertChanges', () => {
    it('should set picklists are revert changes or not', () => {
      const adminPicklistService = TestBed.inject(AdminPicklistService) as AdminPicklistService;

      const expected = true;
      adminPicklistService.setPicklistsIsRevertChanges(expected);

      const emits = [];
      adminPicklistService.picklistsRevertChanges$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(expected);
    });
  });

  describe('setPartIsUnique', () => {
    it('should set part is unique or not', () => {
      const adminPicklistService = TestBed.inject(AdminPicklistService) as AdminPicklistService;

      const expected = true;
      adminPicklistService.setPartIsUnique(expected);

      const emits = [];
      adminPicklistService.partUnique$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(expected);
    });
  });
});
