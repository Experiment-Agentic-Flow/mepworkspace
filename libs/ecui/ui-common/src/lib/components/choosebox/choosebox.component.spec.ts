import { HttpClientModule } from '@angular/common/http';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Store, StoreModule } from '@ngrx/store';
import { ChooseBoxComponent } from './choosebox.component';
import { ChoiceSelected } from './choice-selected';
import { ChooseBoxData } from './choose-box-data';
import { ChooseBoxAccept } from './choose-box-accept.interface';
import { ChooseBoxSelection } from './choose-box-selection.interface';
import { BsComboBoxComponent } from '../bs-combobox/bs-combobox.component';
import { UiCommonModule } from '../../ui-common.module';

describe('ChooseBoxComponent', () => {
  let component: ChooseBoxComponent;
  let fixture: ComponentFixture<ChooseBoxComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        ChooseBoxComponent, BsComboBoxComponent,
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        StoreModule.forRoot({}),
        TranslocoLocaleModule
      ],
      providers: [
        { provide: Store },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(ChooseBoxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function buildChooseBoxData(): ChooseBoxData {
    const data = new ChooseBoxData();
    data.data = [];
    data.selections = [1];
    data.listNames = ['Choices'];
    data.lists = [['a', 'b', 'c']];
    return data;
  }

  function initialize() {
    const data = buildChooseBoxData();
    component.initialize(data, true);
    component.initialize(data, false);
    component.dontFilterFirstChoice = false;
  }

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('initialize', () => {
    it('should populate lists and selections when called with new data', () => {
      const data = buildChooseBoxData();
      component.initialize(data, true);

      expect(component.lists[0]).toEqual(['a', 'b', 'c']);
      expect(component.selections).toEqual([1]);
      expect(component.selectedValue[0]).toBe('b');
      expect(component.listNames).toEqual(['Choices']);
      expect(component.comboboxes).toBeTruthy();
    });

    it('should restore lists from unfiltered snapshot when called with newLists false', () => {
      const data = buildChooseBoxData();
      component.initialize(data, true);
      component.initialize(data, false);

      expect(component.lists[0]).toEqual(['a', 'b', 'c']);
      expect(component.selections).toEqual([1]);
      expect(component.selectedValue[0]).toBe('b');
      expect(component.listNames).toEqual(['Choices']);
    });
  });

  describe('choiceSelected', () => {
    it('should set selection index when a valid item is chosen', () => {
      initialize();
      component.choiceSelected(0, 'a');

      expect(component.selections.length).toBe(1);
      expect(component.selections[0]).toBe(0);
    });

    it('should set selection index to undefined when a non-existent item is chosen', () => {
      initialize();
      component.selections = undefined;
      const selectionCallback = jest.fn<void, [ChoiceSelected, ChooseBoxData]>();
      component.chooseBoxSelection = selectionCallback;

      component.choiceSelected(0, 'z');

      expect(component.selections[0]).toBeUndefined();
      expect(selectionCallback).toHaveBeenCalledTimes(1);
      const [choiceSelected] = selectionCallback.mock.calls[0];
      expect(choiceSelected.list).toBe(0);
      expect(choiceSelected.index).toBe(-1);
    });

    it('should invoke chooseBoxSelection callback with correct list and index when selection changes', () => {
      initialize();
      const selectionCallback = jest.fn<void, [ChoiceSelected, ChooseBoxData]>();
      component.chooseBoxSelection = selectionCallback;

      component.choiceSelected(0, 'b');

      expect(selectionCallback).toHaveBeenCalledTimes(1);
      const [choiceSelected, chooseBoxData] = selectionCallback.mock.calls[0];
      expect(choiceSelected.list).toBe(0);
      expect(choiceSelected.index).toBe(1);
      expect(chooseBoxData.lists).toBeDefined();
      expect(chooseBoxData.selections[0]).toBe(1);
      expect(chooseBoxData.listNames).toEqual(['Choices']);
    });
  });

  describe('editTextChanged', () => {
    xit('should filter list when text is provided', () => {
      initialize();

      component.editTextChanged(0, 'b');
      expect(component.lists[0].length).toBe(1);

      component.editTextChanged(0, '');
      fixture.detectChanges();
      expect(component.lists[0].length).toBe(3);
    });
  });

  describe('dialogKeyUp', () => {
    it('should emit close with false when Escape key is pressed', () => {
      initialize();
      expect(component.lists[0].length).toBe(3);

      let closeValue: boolean | undefined;
      const sub = component.close.subscribe(v => (closeValue = v));

      component.dialogKeyUp(new KeyboardEvent('keyup', { key: 'Escape' }));

      expect(closeValue).toBe(false);

      sub.unsubscribe();
    });

    it('should not emit close when a non-Escape key is pressed', () => {
      initialize();
      const closeSpy = jest.fn();
      const sub = component.close.subscribe(closeSpy);

      component.dialogKeyUp(new KeyboardEvent('keyup', { key: 'Enter' }));

      expect(closeSpy).not.toHaveBeenCalled();

      sub.unsubscribe();
    });
  });

  describe('onOk', () => {
    it('should emit close with true and invoke chooseBoxAccept when accept callback is set', () => {
      initialize();
      const acceptCallback = jest.fn<void, [ChooseBoxData]>();
      component.chooseBoxAccept = acceptCallback;

      let closeValue: boolean | undefined;
      const sub = component.close.subscribe(v => (closeValue = v));

      component.onOk();

      expect(acceptCallback).toHaveBeenCalledTimes(1);
      const [passedData] = acceptCallback.mock.calls[0];
      expect(passedData.lists).toBeDefined();
      expect(passedData.listNames).toEqual(['Choices']);
      expect(passedData.selections).toEqual([1]);
      expect(closeValue).toBe(true);

      sub.unsubscribe();
    });

    it('should emit close with true when no chooseBoxAccept callback is set', () => {
      let closeValue: boolean | undefined;
      const sub = component.close.subscribe(v => (closeValue = v));

      component.onOk();

      expect(closeValue).toBe(true);

      sub.unsubscribe();
    });

    it('should clear selectedValue when onOk is called', () => {
      initialize();
      component.onOk();

      expect(component.selectedValue).toEqual([]);
    });
  });

  describe('init', () => {
    it('should assign chooseBoxSelection and chooseBoxAccept and initialize with provided data when init is called', () => {
      const chooseBoxData = new ChooseBoxData();
      chooseBoxData.listNames = ['Items'];
      chooseBoxData.placeholders = ['Search...'];
      chooseBoxData.lists = [['x', 'y']];
      chooseBoxData.data = [];
      chooseBoxData.selections = [0];
      const chooseBoxSelection = jest.fn() as unknown as ChooseBoxSelection;
      const chooseBoxAccept = jest.fn() as unknown as ChooseBoxAccept;

      component.init({ chooseBoxData, chooseBoxSelection, chooseBoxAccept });

      expect(component.chooseBoxAccept).toBe(chooseBoxAccept);
      expect(component.chooseBoxSelection).toBe(chooseBoxSelection);
      expect(component.lists[0]).toEqual(['x', 'y']);
      expect(component.listNames).toEqual(['Items']);
      expect(component.selections).toEqual([0]);
      expect(component.selectedValue[0]).toBe('x');
    });
  });

});
