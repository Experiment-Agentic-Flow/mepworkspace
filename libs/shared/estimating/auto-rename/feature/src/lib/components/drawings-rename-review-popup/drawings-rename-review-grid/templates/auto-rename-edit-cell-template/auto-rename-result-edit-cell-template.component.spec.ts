import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective } from 'ng-mocks';
import { of } from 'rxjs';
import { AutoRenameResultEditCellTemplateComponent } from './auto-rename-result-edit-cell-template.component';

describe('AutoRenameResultEditCellTemplateComponent', () => {
  let component: AutoRenameResultEditCellTemplateComponent;
  let fixture: ComponentFixture<AutoRenameResultEditCellTemplateComponent>;

  beforeEach(async () => {
    jest.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [AutoRenameResultEditCellTemplateComponent, MockDirective(DxTemplateDirective)],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AutoRenameResultEditCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('On Cancel Button,', () => {
    it('should call closeEditCell', () => {
      const cell = {
        component: {
          closeEditCell: jest.fn().mockName('closeEditCell'),
        },
      };

      component.onCancelButtonClicked(cell);

      expect(cell.component.closeEditCell).toHaveBeenCalledTimes(1);
    });
  });

  describe('On Save Button,', () => {
    ['', undefined, null, '12345'].forEach((numberTextCase) => {
      it(`should save the drawing name and number text (${numberTextCase}) and close the edit cell if name is valid`, () => {
        const cell = {
          component: {
            closeEditCell: jest.fn().mockName('closeEditCell'),
          },
        };

        component.renameDrawingForm.get('drawingName')?.setValue('Valid Name');
        component.renameDrawingForm.get('numberText')?.setValue(numberTextCase);
        component.extensionMethods = {
          checkIfNameAndNumberIsUnique: () => of(null),
          saveNewDrawingNameAndNumber: jest.fn().mockName('saveNewDrawingNameAndNumber'),
        };

        component.onSaveButtonClicked(cell);

        expect(component.extensionMethods.saveNewDrawingNameAndNumber).toHaveBeenCalledWith(
          cell,
          'Valid Name',
          numberTextCase === null ? undefined : numberTextCase // because ?. (Optional Chaining) operator
        );
        expect(cell.component.closeEditCell).toHaveBeenCalledTimes(1);
      });
    });

    it('should not save the drawing name and close the edit cell if name is not unique', () => {
      const cell = {
        component: {
          closeEditCell: jest.fn().mockName('closeEditCell'),
        },
      };
      component.renameDrawingForm.get('drawingName')?.setValue('Some Value');
      component.renameDrawingForm.get('numberText')?.setValue('12345');
      component.extensionMethods = {
        checkIfNameAndNumberIsUnique: () => of({}),
        saveNewDrawingNameAndNumber: jest.fn().mockName('saveNewDrawingNameAndNumber'),
      };

      component.onSaveButtonClicked(cell);

      expect(component.extensionMethods.saveNewDrawingNameAndNumber).not.toHaveBeenCalled();
      expect(cell.component.closeEditCell).not.toHaveBeenCalled();
    });

    ['', undefined, null, ' '].forEach((testCase) => {
      it(`should not save the drawing name and close the edit cell if name is ${testCase}`, () => {
        const cell = {
          component: {
            closeEditCell: jest.fn().mockName('closeEditCell'),
          },
        };
        component.renameDrawingForm.get('drawingName')?.setValue(testCase);
        component.renameDrawingForm.get('numberText')?.setValue('12345');
        component.extensionMethods = {
          checkIfNameAndNumberIsUnique: () => of(null),
          saveNewDrawingNameAndNumber: jest.fn().mockName('saveNewDrawingNameAndNumber'),
        };

        component.onSaveButtonClicked(cell);

        expect(component.extensionMethods.saveNewDrawingNameAndNumber).not.toHaveBeenCalled();
        expect(cell.component.closeEditCell).not.toHaveBeenCalled();
      });
    });
  });
});
