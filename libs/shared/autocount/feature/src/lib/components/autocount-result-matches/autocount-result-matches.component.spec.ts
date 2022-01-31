import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DxScrollViewTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { MatchExtended, SelectedMatch } from '@hcworkspace/shared/autocount/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { AutocountResultMatchesComponent } from './autocount-result-matches.component';
import * as DevExtremeCustomDialog from 'devextreme/ui/dialog';
const originalCustomDialog = DevExtremeCustomDialog.custom;

describe('AutocountResultMatchesComponent', () => {
  let component: AutocountResultMatchesComponent;
  let fixture: ComponentFixture<AutocountResultMatchesComponent>;
  let autocountFacade: AutocountFacade;

  beforeEach(async () => {
    (DevExtremeCustomDialog as any).custom = originalCustomDialog;

    autocountFacade = MockService(AutocountFacade);
    spyOnAllFunctions(autocountFacade);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [DxScrollViewTestDoubleComponent, AutocountResultMatchesComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: AutocountFacade,
          useValue: autocountFacade,
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AutocountResultMatchesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('toggleSelected', () => {
    let searchMatches: MatchExtended[];

    beforeEach(() => {
      searchMatches = [
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match1',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.8,
          orientation: 10,
          height: 10,
          width: 10,
          counted: true,
          selected: true,
          imgDataURL: '',
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match2',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.95,
          orientation: 10,
          height: 10,
          width: 10,
          counted: true,
          selected: true,
          imgDataURL: '',
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match3',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 1.0,
          orientation: 10,
          height: 10,
          width: 10,
          counted: true,
          selected: true,
          imgDataURL: '',
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match4',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.84,
          orientation: 10,
          height: 10,
          width: 10,
          counted: true,
          selected: true,
          imgDataURL: '',
        },
      ];

      component.matches = searchMatches;
      component.searchId = '_searchId_';
    });

    it('should toggle selected status onClick', () => {
      const event = {
        preventDefault: () => {},
        shiftKey: false,
      };

      spyOn(event, 'preventDefault');

      const index = 1;
      component.toggleSelected(event, index);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(component.lastClicked).toEqual(index);
      const selectedMatches: SelectedMatch[] = [
        {
          searchId: component.searchId,
          subSearchId: component.subSearchId,
          className: component.matches[index].className,
          selected: false,
        },
      ];

      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledWith(selectedMatches);
    });

    it('should toggle selected status for multiple matches onClick when shift key is pressed and current index is greater than lastClicked ', () => {
      const event = {
        preventDefault: () => {},
        shiftKey: true,
      };

      spyOn(event, 'preventDefault');
      fixture = TestBed.createComponent(AutocountResultMatchesComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.matches = searchMatches;
      component.searchId = '_searchId_';
      component.lastClicked = 0;

      const index = 3;
      const selectedMatches: SelectedMatch[] = [];
      for (let i = component.lastClicked; i <= index; i++) {
        selectedMatches.push({
          searchId: component.searchId,
          subSearchId: component.subSearchId,
          className: component.matches[i].className,
          selected: false,
        });
      }

      component.toggleSelected(event, index);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(component.lastClicked).toEqual(index);

      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledTimes(1);
      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledWith(selectedMatches);
    });

    it('should toggle selected status for multiple matches onClick when shift key is pressed and current index is lower than lastClicked ', () => {
      const event = {
        preventDefault: () => {},
        shiftKey: true,
      };

      spyOn(event, 'preventDefault');
      fixture = TestBed.createComponent(AutocountResultMatchesComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.matches = searchMatches;
      component.searchId = '_searchId_';
      component.lastClicked = 3;

      const index = 1;
      const selectedMatches = [];
      for (let i = index; i <= component.lastClicked; i++) {
        selectedMatches.push({
          searchId: component.searchId,
          subSearchId: component.subSearchId,
          className: component.matches[i].className,
          selected: false,
        });
      }

      component.toggleSelected(event, index);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(component.lastClicked).toEqual(index);

      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledTimes(1);
      expect(autocountFacade.updateSelectedMatches).toHaveBeenCalledWith(selectedMatches);
    });
  });

  describe('onDefineSecondarySearchArea()', () => {
    it('should emit defineSecondarySearchArea', () => {
      const match: MatchExtended = {
        innerX: 20,
        innerY: 20,
        levelName: '',
        className: '',
        centerX: 10,
        centerY: 10,
        parentCenterX: 10,
        parentCenterY: 10,
        hasSubMatch: false,
        minX: 10,
        minY: 10,
        maxX: 10,
        maxY: 10,
        confidence: 0.8,
        orientation: 10,
        height: 10,
        width: 10,
        counted: true,
        selected: true,
        imgDataURL: '',
      };

      const defineSecondarySearchAreaSpy = spyOn(component.defineSecondarySearchArea, 'emit');

      component.onDefineSecondarySearchArea(match);

      expect(defineSecondarySearchAreaSpy).toHaveBeenCalledWith(match);
    });
  });

  describe('onDeleteMatch', () => {
    let searchMatches: MatchExtended[];

    beforeEach(() => {
      searchMatches = [
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match1',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.8,
          orientation: 10,
          height: 10,
          width: 10,
          counted: true,
          selected: true,
          imgDataURL: '',
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match2',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.95,
          orientation: 10,
          height: 10,
          width: 10,
          counted: true,
          selected: true,
          imgDataURL: '',
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: 'match3',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 1.0,
          orientation: 10,
          height: 10,
          width: 10,
          counted: true,
          selected: true,
          imgDataURL: '',
        },
      ];

      component.matches = searchMatches;
      component.searchId = 'search-1';
    });

    it('should call delete on the server and remove the match from the match array on Delete action', fakeAsync(() => {
      const matchToDelete = component.matches[2];

      (DevExtremeCustomDialog as any).custom = jasmine.createSpy('custom').and.returnValue({
        show: jasmine.createSpy('DxDialogShow').and.returnValue(Promise.resolve(true)),
      });

      component.onDeleteMatch(matchToDelete);

      tick(1);

      expect(autocountFacade.deletePatternSearchMatches).toHaveBeenCalledWith('search-1', ['match3']);
      expect(component.matches).toEqual(searchMatches.filter((m) => m.className !== matchToDelete.className));
    }));

    it('should NOT call delete on the server and remove the match from the match array on Delete action', fakeAsync(() => {
      const matchToDelete = {
        innerX: 20,
        innerY: 20,
        levelName: '',
        className: 'match_other',
        centerX: 10,
        centerY: 10,
        parentCenterX: 10,
        parentCenterY: 10,
        hasSubMatch: false,
        minX: 10,
        minY: 10,
        maxX: 10,
        maxY: 10,
        confidence: 0.8,
        orientation: 10,
        height: 10,
        width: 10,
        counted: true,
        selected: true,
        imgDataURL: '',
      };

      (DevExtremeCustomDialog as any).custom = jasmine.createSpy('custom').and.returnValue({
        show: jasmine.createSpy('DxDialogShow').and.returnValue(Promise.resolve(true)),
      });

      component.onDeleteMatch(matchToDelete);

      tick(1);

      expect(autocountFacade.deletePatternSearchMatches).toHaveBeenCalledWith('search-1', ['match_other']);
      expect(component.matches).toEqual(searchMatches);
    }));

    it('should not call delete on the server and not remove the match from the match array if confirmation modal is closed', fakeAsync(() => {
      const matchToDelete = component.matches[2];

      (DevExtremeCustomDialog as any).custom = jasmine.createSpy('custom').and.returnValue({
        show: jasmine.createSpy('DxDialogShow').and.returnValue(Promise.resolve(false)),
      });

      component.onDeleteMatch(matchToDelete);

      tick(1);

      expect(autocountFacade.deletePatternSearchMatches).not.toHaveBeenCalled();
    }));

    it('should add onClick functions to the custom modal buttons', fakeAsync(() => {
      const matchToDelete = component.matches[2];

      (DevExtremeCustomDialog as any).custom = jasmine.createSpy('custom').and.returnValue({
        show: jasmine.createSpy('DxDialogShow').and.returnValue(Promise.resolve(true)),
      });

      component.onDeleteMatch(matchToDelete);

      const customDialogCallOptions = (DevExtremeCustomDialog.custom as jasmine.Spy).calls.mostRecent().args[0];

      tick(1);

      expect(customDialogCallOptions.buttons[0].onClick()).toBeFalsy();
      expect(customDialogCallOptions.buttons[1].onClick()).toBeTruthy();
    }));

    it('should emit updateMatchesList onDeleteMatch', fakeAsync(() => {
      const matchToDelete = component.matches[2];

      (DevExtremeCustomDialog as any).custom = jasmine.createSpy('custom').and.returnValue({
        show: jasmine.createSpy('DxDialogShow').and.returnValue(Promise.resolve(true)),
      });
      const updateMatchesListSpy = spyOn(component.updateMatchesList, 'emit');

      component.onDeleteMatch(matchToDelete);

      tick(1);

      expect(updateMatchesListSpy).toHaveBeenCalledWith(component.matches.length);
    }));

    it('should delete match for subSearchResult', fakeAsync(() => {
      component.subSearchId = '_subSearchId_';
      const matchToDelete = component.matches[2];

      (DevExtremeCustomDialog as any).custom = jasmine.createSpy('custom').and.returnValue({
        show: jasmine.createSpy('DxDialogShow').and.returnValue(Promise.resolve(true)),
      });

      component.onDeleteMatch(matchToDelete);

      tick();

      expect(autocountFacade.deletePatternSearchMatches).toHaveBeenCalledWith('_subSearchId_', ['match3']);
    }));
  });
});
