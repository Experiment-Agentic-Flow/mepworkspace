import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { TextInputLogic, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { TotalsPageEditItem } from '../totals-page-edit-item';
import { EditSpacerComponent } from './edit-spacer.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';

describe('EditSpacerComponent', () => {
  let component: EditSpacerComponent;
  let fixture: ComponentFixture<EditSpacerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        UiCommonModule,
      ],
      declarations: [EditSpacerComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditSpacerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      const spacer = new TotalsPageEditItem();
      spacer.totalsPageItem.name = 'name';
      fixture.detectChanges();

      expect(component).toBeTruthy();
      // Coverage
      component.ngOnChanges({
        focusByFieldName: new SimpleChange(undefined, true, true),
        spacerToEdit: new SimpleChange(undefined, new TotalsPageEditItem(), true),
      });
      // else path
      component.focusByFieldName = '';
      component.ngOnChanges({
        focusByFieldName: new SimpleChange(undefined, undefined, true),
        spacerToEdit: new SimpleChange(undefined, undefined, true),
      });
    });
  });

  describe('spacer', () => {
    it('should apply the details for the selected row when spacer is set', () => {
      const item = new TotalsPageEditItem();
      item.totalsPageItem.name = 'spacer';
      component.spacer = item;
      expect(component.spacer.totalsPageItem.name).toBe('spacer');
      expect(component.spacerNameLogic.value).toBe('spacer');
    });
  });

  describe('onNameChange', () => {
    it('should emit fieldChanged with correct field name and new value when name has no validation error', () => {
      component.spacer = new TotalsPageEditItem();
      component.spacer.totalsPageItem.name = 'old name';
      component.spacerNameLogic = new TextInputLogic();
      component.spacerNameLogic.value = 'Spacer 1';
      const spy = jest.spyOn(component.fieldChanged, 'emit');
      component.onNameChange();
      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({
          fieldName: 'name',
          newValue: 'Spacer 1',
        })
      );
    });

    it('should not emit fieldChanged when there is a validation error on the name field', () => {
      component.spacer.totalsPageItem.name = 'old name';
      component.spacerNameLogic = new TextInputLogic();
      component.spacerNameLogic.value = 'test';
      component.spacerNameLogic.errorCode = 'error';
      const spy = jest.spyOn(component.fieldChanged, 'emit');
      component.onNameChange();
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('validateSpacerNameKey', () => {
    it('should clear the error code when name value is within allowed length', () => {
      component.spacerNameLogic.value = 'name';
      component.validateSpacerNameKey();
      expect(component.spacerNameLogic.errorCode).toBe('');
    });

    it('should set fieldMustBeFewerChars error and errorArgs when name exceeds max length', () => {
      component.spacerNameLogic.value =
        'very Large value to test Name validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcddsdsdsd';
      component.validateSpacerNameKey();
      expect(component.spacerNameLogic.errorCode).toBe('fieldMustBeFewerChars');
      expect(component.spacerNameLogic.errorArgs).toEqual({ maxLength: component.spacerNameMax });
    });

    it('should return undefined and not set error when name has no value', () => {
      component.spacerNameLogic.value = null;
      const result = component.validateSpacerNameKey();
      expect(result).toBeUndefined();
      expect(component.spacerNameLogic.errorCode).toBe('');
    });
  });

  describe('setFieldValues', () => {
    it('should set spacerNameLogic value from the provided spacer name when setFieldValues is called', () => {
      const spacer = new TotalsPageEditItem();
      spacer.totalsPageItem.name = 'spacer 1';
      component.focusByFieldName = 'name';
      component.setFieldValues(spacer);
      expect(component.spacerNameLogic.value).toBe(spacer.totalsPageItem.name);
    });
  });

  describe('undoRedoStack', () => {
    it('should update spacerNameLogic value when undo event fires for the name field', () => {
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
