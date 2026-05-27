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
    fixture = TestBed.createComponent(ChooseBoxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function initialize() {
    const data = new ChooseBoxData();
    data.data = [];
    data.selections = [1];
    data.listNames = ['Choices'];
    data.lists = [];
    const list = ['a', 'b', 'c'];
    data.lists.push(list);

    component.initialize(data, true);
    component.initialize(data, false);

    component.dontFilterFirstChoice = false;
  }

  function selectionCallback(selected: ChoiceSelected, data: ChooseBoxData) {}

  let accepted = false;
  function acceptCallback(data: ChooseBoxData) {
    accepted = true;
  }

  let closed = false;
  function onClose() {
    closed = true;
  }

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('initialize', () => {
    it('should initialize', () => {
      initialize();
      // fixture.detectChanges();

      expect(component.comboboxes).toBeTruthy();
      expect(component.comboboxes.length).toBe(0);
    });
  });

  describe('choiceSelected', () => {
    it('should select', () => {
      initialize();
      component.choiceSelected(0, 'a');
      // fixture.detectChanges();

      expect(component.selections.length).toBe(1);
      expect(component.selections[0]).toBe(0);

      component.selections = undefined;
      component.chooseBoxSelection = selectionCallback;

      component.choiceSelected(0, 'b');
      // fixture.detectChanges();
      expect(component.selections[0]).toBe(1);

      component.choiceSelected(0, 'z');
      // fixture.detectChanges();
      expect(component.selections[0]).toBe(undefined);
    });
  });

  describe('editTextChanged', () => {
    // TODO:
    xit('should filter', () => {
      initialize();
      // fixture.detectChanges();

      //const list = document.getElementById("combo0List");
      component.editTextChanged(0, 'b');
      // fixture.detectChanges();
      expect(component.lists[0].length).toBe(1);
      //expect(list.classList.contains('show')).toBeFalsy();

      component.editTextChanged(0, '');
      fixture.detectChanges();
      expect(component.lists[0].length).toBe(3);
      //expect(list.classList.contains('show')).toBeFalsy();
    });
  });

  describe('dialogKeyUp', () => {
    it('should cancel on escape key', () => {
      initialize();
      // fixture.detectChanges();
      expect(component.lists[0].length).toBe(3);

      closed = false;
      accepted = false;
      const sub = component.close.subscribe(onClose);

      const event = new KeyboardEvent('keyup', { key: 'Escape' });
      component.dialogKeyUp(event);
      // fixture.detectChanges();

      expect(accepted).toBeFalsy();
      expect(closed).toBeTruthy();

      sub.unsubscribe();
    });
  });

  describe('onOk', () => {
    it('should onOk', () => {
      component.onOk(); // else path

      initialize();
      // fixture.detectChanges();
      expect(component.lists[0].length).toBe(3);

      component.chooseBoxAccept = acceptCallback;
      accepted = false;
      closed = false;
      const sub = component.close.subscribe(onClose);

      component.onOk();

      expect(accepted).toBeTruthy();
      expect(closed).toBeTruthy();

      sub.unsubscribe();
    });
  });

  describe('init', () => {
    it('should init', () => {
      let chooseBoxData = new ChooseBoxData();
      chooseBoxData.listNames = [];
      chooseBoxData.placeholders = [];
      chooseBoxData.lists = [];
      chooseBoxData.data = [];
      chooseBoxData.selections = [];
      let chooseBoxSelection = {} as ChooseBoxSelection;
      let chooseBoxAccept = {} as ChooseBoxAccept;

      component.init({chooseBoxData: chooseBoxData, chooseBoxSelection: chooseBoxSelection, chooseBoxAccept: chooseBoxAccept})

      expect(component.chooseBoxAccept).toBe(chooseBoxAccept);
      expect(component.chooseBoxSelection).toBe(chooseBoxSelection);
    });
  });

});
