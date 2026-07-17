import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { UpdateRelationshipRequest } from '@hcworkspace/shared/content/distributor/management/model';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxPopupComponent, DxScrollViewComponent, DxSelectBoxComponent, DxTemplateDirective } from 'devextreme-angular';
import { DxiToolbarItemComponent } from 'devextreme-angular/ui/nested';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, Subject, of } from 'rxjs';
import { EditRelationshipComponent } from './edit-relationship-dialog.component';

describe('EditRelationshipDialog', () => {
  let component: EditRelationshipComponent;
  let fixture: ComponentFixture<EditRelationshipComponent>;

  beforeEach(async () => {
    const toastServiceStub = MockService(MepToastService, {
      success: () => {},
      error: () => {},
    });

    const distributorFacade = MockService(DistributorManagementFacade, {
      selectedRelationship$: EMPTY,
      isUpdatedRelationshipSuccess$: EMPTY,
      isUpdatedRelationshipFailure$: EMPTY,
      updateRelationship: () => {},
      selectedRelationship: () => {},
    });

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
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
      declarations: [
        EditRelationshipComponent,
        MockDirective(SpinnerDirective),
        MockComponent(DxPopupComponent),
        MockComponent(DxScrollViewComponent),
        MockComponent(DxSelectBoxComponent),
        MockComponent(DxiToolbarItemComponent),
        MockDirective(DxTemplateDirective),
      ],
      providers: [
        { provide: DistributorManagementFacade, useFactory: () => distributorFacade },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditRelationshipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  const mockTranslateObject = (translationKey, translationValue) => {
    const transloco = TestBed.inject(TranslocoService);
    jest
      .spyOn(transloco, 'translateObject')
      .mockImplementation((key: any) => (key === translationKey ? translationValue : undefined));
  };

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('EditRelationshipForm', () => {
    it('should create the editRelationship form all fields', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.erpVendorCodeControl).toBeTruthy();
      expect(component.emailControl).toBeTruthy();
    });

    it('should set isDisabled to true when oldErpVendorCode is equal with the old one value', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.oldErpVendor = '123';
      component.erpVendorCodeControl.setValue('123');

      expect(component.isDisabled).toBeTruthy();
    });

    it('should set isDisabled to false when oldErpVendorCode is not equal with the old one value', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.oldErpVendor = '123';
      component.erpVendorCodeControl.setValue('12345');

      expect(component.isDisabled).toBeFalsy();
    });
  });

  describe('OnSelectedContactsChange', () => {
    it('should update newContacts with right emails', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const contactSelectComponent = {
        validateSelectedContacts: jest.fn(),
      };
      component.contactSelectComponent = contactSelectComponent as any;

      const contacts = [{ email: 'test@mail.com' }, { email: 'test1@mail.com' }];

      component.emailControl.setValue(['test2@gmail.com']);
      component.contacts$ = of(contacts);
      component.onSelectedContactsChange(contacts);

      expect(component.newContacts).toEqual(contacts.map((val) => val.email));
      expect(component.deletedContacts).toEqual([]);
    });

    it('should update deletedContacts with right emails', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.emailControl.setValue([]);
      component.contacts$ = of([{ email: 'test2@gmail.com' }]);
      component.onSelectedContactsChange([]);

      expect(component.deletedContacts.map((val) => val.email)).toEqual(['test2@gmail.com']);
      expect(component.newContacts).toEqual([]);
      expect(component.isDisabled).toBeFalsy();
    });

    [null, undefined, 'test.com'].forEach((value) => {
      it('should set isDisabled to true when one or more emails are invalid and no one email was deleted', () => {
        const fixture = TestBed.createComponent(EditRelationshipComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        const contactSelectComponent = {
          validateSelectedContacts: jest.fn(),
        };
        component.contactSelectComponent = contactSelectComponent as any;
        const contacts = [{ email: value }];

        component.contacts$ = of([]);
        component.emailControl.setValue([]);
        component.onSelectedContactsChange(contacts);

        expect(component.isDisabled).toBeTruthy();
      });
    });

    it('should set isDisabled to true when no one email was added/deleted', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.contacts$ = of([]);
      component.emailControl.setValue([]);
      component.onSelectedContactsChange([]);

      expect(component.isDisabled).toBeTruthy();
    });
  });

  describe('OnShowind', () => {
    it('should populate oldErpVendor and contacts with right values', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;

      const distributorFacase = TestBed.inject(DistributorManagementFacade);
      distributorFacase.selectedRelationship$ = of({
        erpVendorCode: '1234',
        contacts: [
          { id: '1', email: 'email1' },
          { id: '2', email: 'email2' },
        ],
      });

      fixture.detectChanges();
      component.onShowing();

      expect(component.oldErpVendor).toEqual('1234');
      expect(component.erpVendorCodeControl.value).toEqual('1234');
      expect(component.emailControl.value).toEqual(['email1', 'email2']);
    });

    it('should set contacts to empty', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;

      const distributorFacase = TestBed.inject(DistributorManagementFacade);
      distributorFacase.selectedRelationship$ = of({ erpVendorCode: '1234', contacts: [] });

      fixture.detectChanges();
      component.onShowing();

      expect(component.emailControl.value).toEqual([]);
    });
  });

  describe('ClosePopUp()', () => {
    it('closePopup should emit and reset form', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.editRelationshipForm = <any>{ reset: function () {} };

      jest.spyOn(component.close, 'emit');
      jest.spyOn(component.editRelationshipForm, 'reset');

      component.closePopUp();

      expect(component.close.emit).toHaveBeenCalled();
      expect(component.editRelationshipForm.reset).toHaveBeenCalled();
    });
  });

  describe('OnUpdateEvent', () => {
    let distributorFacade: DistributorManagementFacade;
    let toastService: MepToastService;
    let isUpdatedRelationshipSuccess: Subject<any>;
    let isUpdatedRelationshipFailure: Subject<any>;
    let isCreatedContactSuccess: Subject<any>;
    let isCreatedContactFailure: Subject<any>;
    let isDeletedContactSuccess: Subject<any>;
    let isDeletedContactFailure: Subject<any>;
    let translocoService: TranslocoService;

    beforeEach(() => {
      translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translateObject');

      isUpdatedRelationshipSuccess = new Subject();
      isUpdatedRelationshipFailure = new Subject();
      isCreatedContactSuccess = new Subject();
      isCreatedContactFailure = new Subject();
      isDeletedContactSuccess = new Subject();
      isDeletedContactFailure = new Subject();

      distributorFacade = TestBed.inject(DistributorManagementFacade);
      jest.spyOn(distributorFacade, 'selectedRelationship');
      jest.spyOn(distributorFacade, 'updateRelationship');
      jest.spyOn(distributorFacade, 'createContact');
      jest.spyOn(distributorFacade, 'deleteContact');

      distributorFacade.selectedRelationship$ = of({
        id: '1234',
        contacts: [
          { id: '1', email: 'email1' },
          { id: '2', email: 'email2' },
        ],
      });
      distributorFacade.isUpdatedRelationshipSuccess$ = isUpdatedRelationshipSuccess.asObservable();
      distributorFacade.isUpdatedRelationshipFailure$ = isUpdatedRelationshipFailure.asObservable();
      distributorFacade.isCreatedContactSuccess$ = isCreatedContactSuccess.asObservable();
      distributorFacade.isCreatedContactFailure$ = isCreatedContactFailure.asObservable();
      distributorFacade.isDeletedContactSuccess$ = isDeletedContactSuccess.asObservable();
      distributorFacade.isDeletedContactFailure$ = isDeletedContactFailure.asObservable();

      fixture = TestBed.createComponent(EditRelationshipComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'error');
      jest.spyOn(toastService, 'success');

      component.erpVendorCodeControl.setValue('erp-vendo-code-value');
      component.oldErpVendor = 'erp-vendo-code-value';

      jest.spyOn(component.close, 'emit');
      jest.spyOn(component.editCompleted, 'emit');
    });

    [null, undefined, 'new-value'].forEach((value) => {
      it('should update the erpVendorCode for selected relationship', () => {
        let expectedOperation: UpdateRelationshipRequest;
        mockTranslateObject(
          'distributorManagement.updateRelationshipSuccess',
          'The relationship was successfully updated'
        );
        component.erpVendorCodeControl.setValue(value);
        component.oldErpVendor = '123';

        fixture.detectChanges();
        component.onUpdateEvent();

        isUpdatedRelationshipSuccess.next(true);

        if (value) {
          expectedOperation = {
            op: 'add',
            path: '/details/erpVendorCode',
            value: value,
          };
        } else {
          expectedOperation = {
            op: 'remove',
            path: '/details/erpVendorCode',
            value: null,
          };
        }

        expect(component.showSpinner).toEqual(false);
        expect(distributorFacade.updateRelationship).toHaveBeenCalledWith('1234', [expectedOperation]);
        expect(component.close.emit).toHaveBeenCalled();
        expect(component.editCompleted.emit).toHaveBeenCalled();
        expect(component.erpVendorCodeControl.value).toEqual(null);
        expect(toastService.success).toHaveBeenCalledWith('The relationship was successfully updated');
      });
    });

    it('should not update the erpVendorCode for selected relationship', () => {
      let expectedOperation: UpdateRelationshipRequest;
      component.oldErpVendor = '123';
      mockTranslateObject('distributorManagement.updateRelationshipFailure', 'Failed to update the relationship');

      fixture.detectChanges();
      component.onUpdateEvent();

      isUpdatedRelationshipFailure.next(true);

      expectedOperation = {
        op: 'add',
        path: '/details/erpVendorCode',
        value: component.erpVendorCodeControl.value,
      };

      expect(component.showSpinner).toEqual(false);
      expect(distributorFacade.updateRelationship).toHaveBeenCalledWith('1234', [expectedOperation]);
      expect(component.close.emit).not.toHaveBeenCalled();
      expect(component.erpVendorCodeControl.value).toEqual('erp-vendo-code-value');
      expect(toastService.error).toHaveBeenCalledWith('Failed to update the relationship');
    });

    it('should create a new contacts for selected relationship', () => {
      mockTranslateObject(
        'distributorManagement.updateRelationshipSuccess',
        'The relationship was successfully updated'
      );
      component.newContacts = ['email1@gmail.com', 'email2@gmail.com'];

      fixture.detectChanges();
      component.onUpdateEvent();

      isCreatedContactSuccess.next(true);
      isCreatedContactSuccess.next(true);

      expect(component.showSpinner).toEqual(false);
      expect(distributorFacade.createContact).toHaveBeenCalledTimes(2);
      expect(component.close.emit).toHaveBeenCalled();
      expect(component.editCompleted.emit).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalledWith('The relationship was successfully updated');
    });

    it('should create only one contact when are duplicated', () => {
      mockTranslateObject(
        'distributorManagement.updateRelationshipSuccess',
        'The relationship was successfully updated'
      );
      component.newContacts = ['email1@gmail.com', 'email1@gmail.com', 'email1@gmail.com'];

      fixture.detectChanges();
      component.onUpdateEvent();

      isCreatedContactSuccess.next(true);

      expect(component.showSpinner).toEqual(false);
      expect(distributorFacade.createContact).toHaveBeenCalledTimes(1);
      expect(component.close.emit).toHaveBeenCalled();
      expect(component.editCompleted.emit).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalledWith('The relationship was successfully updated');
    });

    it('should dispaly an error when the contact was not created', () => {
      mockTranslateObject('distributorManagement.updateRelationshipFailure', 'Failed to update the relationship');
      component.newContacts = ['email1@gmail.com'];

      fixture.detectChanges();
      component.onUpdateEvent();

      isCreatedContactFailure.next(true);

      expect(component.showSpinner).toEqual(false);
      expect(distributorFacade.createContact).toHaveBeenCalled();
      expect(component.close.emit).not.toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledWith('Failed to update the relationship');
    });

    it('should delete contacts for selected relationship', () => {
      mockTranslateObject(
        'distributorManagement.updateRelationshipSuccess',
        'The relationship was successfully updated'
      );
      component.deletedContacts = ['email1@gmail.com', 'email2@gmail.com'];

      fixture.detectChanges();
      component.onUpdateEvent();

      isDeletedContactSuccess.next(true);
      isDeletedContactSuccess.next(true);

      expect(component.showSpinner).toEqual(false);
      expect(distributorFacade.deleteContact).toHaveBeenCalledTimes(2);
      expect(component.close.emit).toHaveBeenCalled();
      expect(component.editCompleted.emit).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalledWith('The relationship was successfully updated');
    });

    it('should dispaly an error when the contact was not deleted', () => {
      mockTranslateObject('distributorManagement.updateRelationshipFailure', 'Failed to update the relationship');
      component.deletedContacts = ['email1@gmail.com'];

      fixture.detectChanges();
      component.onUpdateEvent();

      isDeletedContactFailure.next(true);

      expect(component.showSpinner).toEqual(false);
      expect(distributorFacade.deleteContact).toHaveBeenCalled();
      expect(component.close.emit).not.toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledWith('Failed to update the relationship');
    });
  });

  describe('AddCustomItem', () => {
    it('should set value set by user', () => {
      const data = { text: 'new value', customItem: { erpVendorCode: '' } };

      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.addCustomItem(data);

      expect(data.customItem.erpVendorCode).toEqual(data.text);
    });

    [{ text: null }, { text: undefined }].forEach((testCase) => {
      it('should not set any value when user didn t eneter a value', () => {
        const data = { text: testCase.text, customItem: '' };

        const fixture = TestBed.createComponent(EditRelationshipComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.addCustomItem(data);

        expect(data.customItem).toEqual(null);
      });
    });
  });

  describe('NgOnDestroy', () => {
    it('should set the close event to false', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;

      jest.spyOn(component.close, 'emit');

      fixture.detectChanges();
      component.ngOnDestroy();

      expect(component.close.emit).toHaveBeenCalledWith(false);
    });
  });
});
