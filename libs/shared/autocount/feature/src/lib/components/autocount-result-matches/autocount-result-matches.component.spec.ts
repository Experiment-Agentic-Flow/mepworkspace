import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Match } from '@hcworkspace/shared/autocount/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxScrollViewTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { AutocountResultMatchesComponent } from './autocount-result-matches.component';

describe('AutocountResultMatchesComponent', () => {
  let component: AutocountResultMatchesComponent;
  let fixture: ComponentFixture<AutocountResultMatchesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [DxScrollViewTestDoubleComponent, AutocountResultMatchesComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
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
    let searchMatches: Match[];

    beforeEach(() => {
      searchMatches = [
        {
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
        },
        {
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
      expect(component.matches[index].selected).toBeFalsy();
    });

    it('should toggle selected status for multiple matches onClick when shift key is pressed', () => {
      const event = {
        preventDefault: () => {},
        shiftKey: true,
      };

      spyOn(event, 'preventDefault');

      let index = 3;
      component.toggleSelected(event, index);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(component.lastClicked).toEqual(index);

      for (let i = 0; i <= index; i++) {
        expect(component.matches[i].selected).toBeFalsy();
      }

      index = 1;
      component.toggleSelected(event, index);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(component.lastClicked).toEqual(index);

      for (let i = 0; i < index; i++) {
        expect(component.matches[i].selected).toBeFalsy();
      }
    });
  });

  describe('onDefineSecondarySearchArea()', () => {
    it('should emit defineSecondarySearchArea', () => {
      const match: Match = {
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
});
