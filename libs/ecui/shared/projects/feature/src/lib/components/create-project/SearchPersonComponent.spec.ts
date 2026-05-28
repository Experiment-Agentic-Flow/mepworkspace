import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { InputLabelComponent, KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { TestHelper } from '@hcworkspace/ecui/ui-common';
import { MockComponent } from 'ng-mocks';
import { SearchPersonComponent } from './SearchPersonComponent';
import { SearchPersonLogic } from './SearchPersonLogic';
import { setUsers } from './SearchPersonLogic.spec';

describe(SearchPersonComponent.name, () => {
  let comp: SearchPersonComponent;
  let fixture: ComponentFixture<SearchPersonComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [SearchPersonComponent, MockComponent(InputLabelComponent)],
      imports: [FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchPersonComponent);
    comp = fixture.componentInstance;
    comp.searchPersonLogic = new SearchPersonLogic();
    comp.id = 'search';
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component when initialized', () => {
      expect(comp).toBeTruthy();
      expect(comp.showMagicLabel).toBeFalsy();
      expect(comp.foundPersons.length).toBe(0);
      expect(comp.input).toBe('');
    });

    it('should have required UI items when the component is initialized', () => {
      const helper = new TestHelper(fixture.debugElement);
      expect(helper.mustHaveIds(['searchBar'])).toEqual([]);
    });
  });

  describe('input', () => {
    it('should search and update found persons when the input changes', () => {
      setUsers(comp.searchPersonLogic);

      comp.input = 'd';
      fixture.detectChanges();
      expect(comp.showMagicLabel).toBeTruthy();

      let cnt = 0;
      const el = TestHelper.findElement(fixture.debugElement, nl => nl.id === 'searchDropDown') as HTMLElement;
      for (let i = 0; i < el.childNodes.length; i++) {
        const c = el.childNodes[i];
        if (c.nodeName === 'DIV') {
          cnt++;
        }
      }
      expect(cnt).toBe(2, "No. of searching 'd' not 2");

      comp.input = 'mala';
      fixture.detectChanges();
      expect(comp.foundPersons.length).toBe(1);

      comp.input = '';
      fixture.detectChanges();
      expect(comp.foundPersons.length).toBe(0);
      expect(comp.input).toBe('');
      expect(comp.showMagicLabel).toBeFalsy();

      comp.input = 'a@';
      fixture.detectChanges();
      expect(comp.foundPersons.length).toBe(1);
      expect(comp.showMagicLabel).toBeTruthy();

      comp.input = 'a@b.ca';
      fixture.detectChanges();
      expect(comp.foundPersons.length).toBe(1);

      comp.setClearAndFocus();
      fixture.detectChanges();
      expect(comp.foundPersons.length).toBe(0);
      expect(comp.input).toBe('');

      comp.input = 'a a@gmail.com';
      fixture.detectChanges();
      expect(comp.foundPersons.length).toBe(1);
      expect(comp.searchPersonLogic.hasError).toBeTruthy();
    });
  });

  describe('onPersonClick', () => {
    it('should emit a selected person and clear search when a valid email is selected', () => {
      const spy = spyOn(comp.personSelected, 'emit');
      comp.input = 'user1@example.com';
      comp.onPersonClick();
      expect(spy).toHaveBeenCalledWith('user1@example.com');
      expect(spy).toHaveBeenCalledTimes(1);
      expect(comp.foundPersons.length).toBe(0);
      expect(comp.input).toBe('');

      comp.selectPerson({ uuid: undefined });
      expect(spy).toHaveBeenCalledTimes(1); // no emit for undefined uuid

      comp.selectPerson({ uuid: '' });
      expect(spy).toHaveBeenCalledTimes(2); // emits for non-undefined uuid value
    });
  });

  describe('onFocus', () => {
    it('should set and clear focus state when focus changes', () => {
      expect(comp.searchPersonLogic.focused).toBeFalsy();
      expect(comp.borderBottom).toBe('2px solid white');

      comp.onFocus();
      fixture.detectChanges();
      expect(comp.searchPersonLogic.focused).toBeTruthy();
      expect(comp.borderBottom).toBe('2px solid #009AD9');

      comp.onFocusOut();
      fixture.detectChanges();
      expect(comp.searchPersonLogic.focused).toBeFalsy();
      expect(comp.borderBottom).toBe('2px solid white');
    });
  });

  describe('onKeyDown', () => {
    it('should select the entered email when Enter is pressed with a valid email and reject invalid input', () => {
      const emitSpy = spyOn(comp.personSelected, 'emit');

      comp.input = 'a@';
      expect(comp.getSearchTitle(undefined)).toBeUndefined();
      expect(comp.getSearchTitle({ firstName: 'John', lastName: '' })).toBe('John');
      expect(comp.getSearchTitle({ firstName: 'John', lastName: 'Doe' })).toBe('John Doe');

      const stopPropagationSpy = jasmine.createSpy('stopPropagation');
      const preventDefaultSpy = jasmine.createSpy('preventDefault');
      comp.onKeyDown({ key: KeyboardEventKey.Enter, stopPropagation: stopPropagationSpy, preventDefault: preventDefaultSpy } as unknown as KeyboardEvent);
      expect(comp.foundPersons.length).toBe(1);
      expect(stopPropagationSpy).toHaveBeenCalled();
      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(emitSpy).not.toHaveBeenCalled();

      comp.input = 'a@b.ca';
      comp.onKeyDown({ key: KeyboardEventKey.Enter, stopPropagation: () => {}, preventDefault: () => {} } as KeyboardEvent);
      expect(comp.foundPersons.length).toBe(0);
      expect(emitSpy).toHaveBeenCalledWith('a@b.ca');
    });
  });
});
