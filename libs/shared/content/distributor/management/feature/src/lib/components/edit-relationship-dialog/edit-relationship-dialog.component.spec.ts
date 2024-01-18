import { ComponentFixture, TestBed, waitForAsync } from "@angular/core/testing";
import { EditRelationshipComponent } from "./edit-relationship-dialog.component";
import { MockDirective, MockService } from "ng-mocks";
import { DistributorManagementFacade } from "@hcworkspace/shared/content/distributor/management/data-access";
import { EMPTY, Subject, of } from "rxjs";
import { MepToastService } from "@hcworkspace/shared/user-interface/mep-toast";
import { DevExtremeModule } from "devextreme-angular";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { TranslocoService, TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { SpinnerDirective } from "@hcworkspace/shared/user-interface/mep-spinner";
import { UpdateRelationshipRequest } from "@hcworkspace/shared/content/distributor/management/model";

describe('EditRelationshipDialog', () => {
  let component: EditRelationshipComponent;
  let fixture: ComponentFixture<EditRelationshipComponent>;

  beforeEach(waitForAsync(() => {
    const distributorFacade = MockService(DistributorManagementFacade, {
      selectedRelationshipId$: EMPTY,
      isUpdatedRelationshipSuccess$: EMPTY,
      isUpdatedRelationshipFailure$: EMPTY,
      updateRelationship:() => {},
      selectedRelationshipId:() => {}
    });

    const toastServiceStub = MockService(MepToastService, {
      success: () => {},
      error: () => {},
    });

    TestBed.configureTestingModule({
      imports: [
        DevExtremeModule,
        FormsModule,
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [MockDirective(SpinnerDirective)],
      providers: [
        { provide: DistributorManagementFacade, useFactory: () => distributorFacade },
        { provide: MepToastService, useFactory: () => toastServiceStub },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditRelationshipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  const mockTranslateObject = (translationKey, translationValue) => {
  const transloco = TestBed.inject(TranslocoService);

  transloco.translateObject = jasmine
    .createSpy('translateObject')
    .withArgs(jasmine.any(String))
    .and.returnValue(undefined)
    .withArgs(translationKey)
    .and.returnValue(translationValue);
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
      expect(component.supplierNameControl).toBeTruthy();
      expect(component.addressControl).toBeTruthy();
      expect(component.emailControl).toBeTruthy();
    });
  });

  describe('OnSelectedContactsChange', () => {
    it('onSelectedContactsChange() should update form with emails', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const contacts = [{ email: 'test@mail.com'}, {email: 'test1@mail.com'}];

      component.onSelectedContactsChange(contacts);
      
      expect(component.emailControl.value).toEqual(contacts.map(val => val.email));
    });
  });

  describe('ClosePopUp()', () => {
    it('closePopup should emit and reset form', () => {
      const fixture = TestBed.createComponent(EditRelationshipComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.editRelationshipForm = <any>{ reset: function () {} };

      spyOn(component.close, 'emit');
      spyOn(component.editRelationshipForm, 'reset');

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
    let translocoService: TranslocoService;

    beforeEach(() => {
      translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject');

      isUpdatedRelationshipSuccess = new Subject();
      isUpdatedRelationshipFailure = new Subject();

      distributorFacade = TestBed.inject(DistributorManagementFacade);
      spyOn(distributorFacade, 'selectedRelationshipId');
      spyOn(distributorFacade, 'updateRelationship');

      distributorFacade.selectedRelationshipId$ = of('relationshipId');
      distributorFacade.isUpdatedRelationshipSuccess$ = isUpdatedRelationshipSuccess.asObservable();
      distributorFacade.isUpdatedRelationshipFailure$ = isUpdatedRelationshipFailure.asObservable();

      fixture = TestBed.createComponent(EditRelationshipComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'error');
      spyOn(toastService, 'success');

      component.erpVendorCodeControl.setValue('erp-vendo-code-value');

      spyOn(component.close, 'emit');
      spyOn(component.editCompleted, 'emit');
    });

    [ null, undefined, 'new-value' ].forEach((value) => {
      it('should update the erpVendorCode for selected relationship', () => {
        let expectedOperation: UpdateRelationshipRequest;
        mockTranslateObject('distributorManagement.updateRelationshipSuccess', 'The relationship was successfully updated');
        component.erpVendorCodeControl.setValue(value);

        fixture.detectChanges();
        component.onUpdateEvent();

        isUpdatedRelationshipSuccess.next(true);

        if(value) {
          expectedOperation = {
            op: 'add',
            path: '/details/erpVendorCode',
            value: value
          }
        } else {
          expectedOperation = {
            op: 'remove',
            path: '/details/erpVendorCode',
            value: null
          }
        }

        expect(component.showSpinner).toEqual(false);
        expect(distributorFacade.updateRelationship).toHaveBeenCalledWith('relationshipId', [expectedOperation]);
        expect(component.close.emit).toHaveBeenCalled();
        expect(component.editCompleted.emit).toHaveBeenCalled();
        expect(component.erpVendorCodeControl.value).toEqual(null);
        expect(toastService.success).toHaveBeenCalledWith('The relationship was successfully updated');
      });
    });

    it('should not update the erpVendorCode for selected relationship', () => {
      let expectedOperation: UpdateRelationshipRequest;
      mockTranslateObject('distributorManagement.updateRelationshipFailure', 'Failed to update the relationship');

      fixture.detectChanges();
      component.onUpdateEvent();

      isUpdatedRelationshipFailure.next(true);

      expectedOperation = {
        op: 'add',
        path: '/details/erpVendorCode',
        value: component.erpVendorCodeControl.value
      }

      expect(component.showSpinner).toEqual(false);
      expect(distributorFacade.updateRelationship).toHaveBeenCalledWith('relationshipId', [expectedOperation]);
      expect(component.close.emit).not.toHaveBeenCalled();
      expect(component.erpVendorCodeControl.value).toEqual('erp-vendo-code-value');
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

    [
      { text: null },
      { text: undefined }
    ].forEach((testCase) => {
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

      spyOn(component.close, 'emit');

      fixture.detectChanges();
      component.ngOnDestroy();

      expect(component.close.emit).toHaveBeenCalledWith(false);
    })
  });
});
