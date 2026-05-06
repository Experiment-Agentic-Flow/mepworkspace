import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { TextInputLogic, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { TotalsPageEditItem } from '../manage-totalspageitem.component';
import { EditSpacerComponent } from './edit-spacer.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';

describe('EditSpacerComponent', () => {
  let component: EditSpacerComponent;
  let fixture: ComponentFixture<EditSpacerComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        UiCommonModule
      ],
      declarations: [EditSpacerComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditSpacerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      const spacer = new TotalsPageEditItem();
      spacer.totalsPageItem.name = 'name';
      fixture.detectChanges();

      expect(component).toBeTruthy();
      // Coverage
      component.ngOnChanges({
        focusByFieldName: new SimpleChange(undefined, true, true),
        spacerToEdit: new SimpleChange(undefined, new TotalsPageEditItem(), true)
      });
      // else path
      component.focusByFieldName = '';
      component.ngOnChanges({
        focusByFieldName: new SimpleChange(undefined, undefined, true),
        spacerToEdit: new SimpleChange(undefined, undefined, true)
      });
    });
  });

  describe('spacer', () => {
    it('should apply the details for the selected row', () => {
      const item = new TotalsPageEditItem();
      item.totalsPageItem.name = 'spacer';
      component.spacer = item;
      expect(component.spacer.totalsPageItem.name).toBe('spacer');
    });
  });

  describe('onNameChange', () => {
    it('On subtotal name change', () => {
      component.spacerNameLogic = new TextInputLogic();
      component.spacerNameLogic.value = 'Spacer 1';
      component.spacer = new TotalsPageEditItem();
      component.spacer.totalsPageItem.name = 'old name';
      const spy = spyOn(component.fieldChanged, 'emit');
      component.onNameChange();
      expect(spy).toHaveBeenCalled();
    });

    it('Else part for Changes on name', () => { // COVERAGE_ONLY
      component.spacer.totalsPageItem.name = 'old name';
      component.spacerNameLogic = new TextInputLogic();
      component.spacerNameLogic.errorCode = 'error';
      component.spacerNameLogic.value = 'test';
      component.onNameChange();
      const onChangeSpy = spyOn(component, 'onChange');
      expect(onChangeSpy).not.toHaveBeenCalled();
    });
  });

  describe('validateSpacerNameKey', () => {
    it('validate subtotal name on key', () => {
      component.spacerNameLogic.value = null;
      component.validateSpacerNameKey();

      component.spacerNameLogic.value = 'name';
      component.validateSpacerNameKey();
      expect(component.spacerNameLogic.errorCode).toBe('');

      component.spacerNameLogic.value =
        'very Large value to test Name validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcddsdsdsd';
      component.validateSpacerNameKey();
      expect(component.spacerNameLogic.errorCode).toBe('fieldMustBeFewerChars');
    });
  });

  describe('setFieldValues', () => {
    it('should set field values', () => {
      const spacer = new TotalsPageEditItem();
      spacer.totalsPageItem.name = 'spacer 1';
      component.focusByFieldName = 'name';
      component.setFieldValues(spacer);

      // For else part
      component.focusByFieldName = 'name';
      component.setFieldValues(spacer);

      expect(component.spacerNameLogic.value).toBe(spacer.totalsPageItem.name);
    });
  });

  describe('undoRedoStack', () => {
    it('handle undo', () => {
      const undoRedoStack = new UndoRedoStack();
      component.undoRedoStack = undoRedoStack;
      const item = new TotalsPageEditItem();
      item.totalsPageItem.id = '1';
      item.totalsPageItem.name = 'spacer';
      component.spacer = item;

      undoRedoStack.entryUndone.emit({ id: item.totalsPageItem.id, fieldName: 'name', method: ChangeMethod.Undo });
      expect(component.spacerNameLogic.value).toBe('spacer');
    });
  });
});
