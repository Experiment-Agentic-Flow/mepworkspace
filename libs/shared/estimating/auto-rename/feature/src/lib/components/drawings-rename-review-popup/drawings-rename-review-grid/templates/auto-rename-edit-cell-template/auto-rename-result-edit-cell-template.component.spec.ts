import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxTemplateModule } from 'devextreme-angular';
import { MockModule } from 'ng-mocks';
import { AutoRenameResultEditCellTemplateComponent } from './auto-rename-result-edit-cell-template.component';
import { ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';

describe('AutoRenameResultEditCellTemplateComponent', () => {
  let component: AutoRenameResultEditCellTemplateComponent;
  let fixture: ComponentFixture<AutoRenameResultEditCellTemplateComponent>;

  beforeEach(async () => {
    jest.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [
        MockModule(DxTemplateModule),
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
      ],
      declarations: [AutoRenameResultEditCellTemplateComponent],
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
    it('should save the drawing name and close the edit cell if name is valid', () => {
      const cell = {
        component: {
          closeEditCell: jest.fn().mockName('closeEditCell'),
        },
      };
      component.renameDrawingForm.get('drawingName')?.setValue('Some Value');
      component.extensionMethods = {
        checkIfNameIsUnique: () => of(null),
        saveNewDrawingName: jest.fn().mockName('saveNewDrawingName'),
      };

      component.onSaveButtonClicked(cell);

      expect(component.extensionMethods.saveNewDrawingName).toHaveBeenCalledWith(cell, 'Some Value');
      expect(cell.component.closeEditCell).toHaveBeenCalledTimes(1);
    });

    it('should not save the drawing name and close the edit cell if name is not unique', () => {
      const cell = {
        component: {
          closeEditCell: jest.fn().mockName('closeEditCell'),
        },
      };
      component.renameDrawingForm.get('drawingName')?.setValue('Some Value');
      component.extensionMethods = {
        checkIfNameIsUnique: () => of({}),
        saveNewDrawingName: jest.fn().mockName('saveNewDrawingName'),
      };

      component.onSaveButtonClicked(cell);

      expect(component.extensionMethods.saveNewDrawingName).not.toHaveBeenCalled();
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
        component.extensionMethods = {
          checkIfNameIsUnique: () => of(null),
          saveNewDrawingName: jest.fn().mockName('saveNewDrawingName'),
        };

        component.onSaveButtonClicked(cell);

        expect(component.extensionMethods.saveNewDrawingName).not.toHaveBeenCalled();
        expect(cell.component.closeEditCell).not.toHaveBeenCalled();
      });
    });
  });
});
