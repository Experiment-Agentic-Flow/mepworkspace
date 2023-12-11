import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { AddNewManufacturerComponent } from './add-new-manufacturer.component';
import { custom } from 'devextreme/ui/dialog';
import { DxSelectBoxModule, DxTextBoxModule } from 'devextreme-angular';

describe('AddNewManufacturerComponent', () => {
  let component: AddNewManufacturerComponent;
  let fixture: ComponentFixture<AddNewManufacturerComponent>;
  let confirmDialog = custom;
  const jobManagementFacadeStub = MockService(JobManagementFacade, {
    handleJobImportDialog: () => {},
    handleAddNewMfrDialog: () => {},
    handleAddNewHeaderDialog: () => {}
  });
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        DxSelectBoxModule,
        DxTextBoxModule
      ],
      declarations: [AddNewManufacturerComponent],
      providers: [
        { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AddNewManufacturerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onAddNewMfrDialogClose Confirmation', () => {
    [true, false].forEach((flag) => {
      it('should close popup with confrimation Yes / No', () => {
        const confirmSpy = (component.dialogFns.custom = jasmine.createSpy('custom').and.callFake(() => {
          return {
            show: () => {
              return Promise.resolve(flag);
            },
          };
        }));
        fixture.detectChanges();
        component.onAddNewMfrDialogClose();
        const dialogButtons = confirmSpy.calls.all()[0].args[0].buttons;
        expect(confirmSpy).toHaveBeenCalled();
        expect(dialogButtons[0].onClick(null)).toBeFalsy();
        expect(dialogButtons[0].elementAttr).toEqual({ class: 'modal-blue-button' });
        expect(dialogButtons[1].onClick(null)).toBeTruthy();

        const showFunc = {
          show: (): Promise<boolean> => {
            return Promise.resolve(flag);
          },
        };
        confirmSpy.and.returnValue(showFunc);
        expect(component.onAddNewMfrDialogClose).toBeTruthy();
      });
    });
  });
});
