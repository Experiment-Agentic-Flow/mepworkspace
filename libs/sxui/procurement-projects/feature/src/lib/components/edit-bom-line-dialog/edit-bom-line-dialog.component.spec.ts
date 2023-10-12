import { ComponentFixture, TestBed, waitForAsync } from "@angular/core/testing";
import { EditBomLineDialogComponent } from "./edit-bom-line-dialog.component"
import { MockDirective, MockService } from "ng-mocks";
import { SxuiProjectsFacade } from "@hcworkspace/sxui/procurement-projects/data-access";
import { EMPTY, Subject, of } from "rxjs";
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { DevExtremeModule } from "devextreme-angular";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { SpinnerDirective } from "@hcworkspace/shared/user-interface/mep-spinner";
import { MepToastService } from "@hcworkspace/shared/user-interface/mep-toast";

describe('EditBomLineDialog', () => {
  let component: EditBomLineDialogComponent;
  let fixture: ComponentFixture<EditBomLineDialogComponent>;

  beforeEach(waitForAsync(() => {
    const projectsFacadeStub = MockService(SxuiProjectsFacade, {
      isUpdatedBomLinesSuccess$: EMPTY,
      isUpdatedBomLinesFailure$: EMPTY,
      selectedBomLines$: EMPTY,
      updateBomLines: () => {}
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
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot()],
      declarations: [MockDirective(SpinnerDirective)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditBomLineDialogComponent);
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

  describe('EditBomLineForm', () => {
    it('should create the editBomLine form with costCode and quantity controls', () => {
      const fixture = TestBed.createComponent(EditBomLineDialogComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.costCodeControl).toBeTruthy();
      expect(component.quantityControl).toBeTruthy();
    });

    it('should set isDisabled to true when costCode and quantity are empty', () => {
      const fixture = TestBed.createComponent(EditBomLineDialogComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.costCodeControl.setValue('');
      component.quantityControl.setValue('');
      component.formValueChanges();

      expect(component.isDisabled).toBeTruthy();
    });

    it('should set isDisabled to false when costCode has value and quantity is empty', () => {
      const fixture = TestBed.createComponent(EditBomLineDialogComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.costCodeControl.setValue('cost-code-test');
      component.quantityControl.setValue('');
      component.formValueChanges();

      expect(component.isDisabled).toBeFalsy();
    });

    it('should set isDisabled to false when quantity has value and costCode is empty', () => {
      const fixture = TestBed.createComponent(EditBomLineDialogComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.costCodeControl.setValue('');
      component.quantityControl.setValue('quantity-test');
      component.formValueChanges();

      expect(component.isDisabled).toBeFalsy();
    });
  });

  describe('ClosePopUp()', () => {
    it('closePopup should emit and reset form', () => {
      const fixture = TestBed.createComponent(EditBomLineDialogComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.editBomLineForm = <any>{ reset: function () {} };

      spyOn(component.close, 'emit');
      spyOn(component.editBomLineForm, 'reset');

      component.closePopUp();

      expect(component.close.emit).toHaveBeenCalled();
      expect(component.editBomLineForm.reset).toHaveBeenCalled();
    });
  });

  describe('DecimalValidator', () => {
    it('should set the value of quantityControl to undefined when user is traing to enter 0 quantity', () => {
      const fixture = TestBed.createComponent(EditBomLineDialogComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      const inputElement = { target: { value: '0' } };

      component.decimalValidator(inputElement);
      expect(component.quantityControl.value).toEqual(undefined);
    });

    it('should truncate input before the decimal to 6 digits', () => {
      const fixture = TestBed.createComponent(EditBomLineDialogComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      const inputElement = { target: { value: '12345678.12' } };

      component.decimalValidator(inputElement);
      expect(component.quantityControl.value).toEqual('123456.12');
    });

    it('should truncate input after the decimal to 2 digits', () => {
      const fixture = TestBed.createComponent(EditBomLineDialogComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      const inputElement = { target: { value: '123.45678' } };

      component.decimalValidator(inputElement);
      expect(component.quantityControl.value).toEqual('123.45');
    });

    it('should not truncate if input is within limits', () => {
      const fixture = TestBed.createComponent(EditBomLineDialogComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      const inputElement = { target: { value: '12345.67' } };

      component.decimalValidator(inputElement);
      expect(component.quantityControl.value).toEqual('12345.67');
    });
  });

  describe('OnUpdateEvent', () => {
    let projectsFacade: SxuiProjectsFacade;
    let toastService: MepToastService;
    let isUpdatedBomLinesSuccess: Subject<any>;
    let isUpdatedBomLinesFailure: Subject<any>;
    let translocoService: TranslocoService;

    beforeEach(() => {
      translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject');

      isUpdatedBomLinesSuccess = new Subject();
      isUpdatedBomLinesFailure = new Subject();

      projectsFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectsFacade, 'updateBomLines');

      projectsFacade.isUpdatedBomLinesSuccess$ = isUpdatedBomLinesSuccess.asObservable();
      projectsFacade.isUpdatedBomLinesFailure$ = isUpdatedBomLinesFailure.asObservable();

      projectsFacade.selectedBomLines$ = of(['id-1']);

      fixture = TestBed.createComponent(EditBomLineDialogComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'error');
      spyOn(toastService, 'success');

      component.costCodeControl.setValue('cost-code-value');
      component.quantityControl.setValue('quantity-value');

      spyOn(component.close, 'emit');
      spyOn(component.editCompleted, 'emit');
    });

    it('should update the costCode and quantity for more bom lines', () => {
      mockTranslateObject('procurementProjects.updateBomLinesSuccess', 'The bom lines were updated');
      projectsFacade.selectedBomLines$ = of(['id-1', 'id-2']);

      fixture.detectChanges();
      component.onUpdateEvent();

      isUpdatedBomLinesSuccess.next(true);
      isUpdatedBomLinesSuccess.next(true);

      expect(component.showSpinner).toEqual(false);
      expect(projectsFacade.updateBomLines).toHaveBeenCalled();
      expect(component.close.emit).toHaveBeenCalled();
      expect(component.editCompleted.emit).toHaveBeenCalled();
      expect(component.costCodeControl.value).toEqual(null);
      expect(component.quantityControl.value).toEqual(null);
      expect(toastService.success).toHaveBeenCalledWith('The bom lines were updated', null, 1200);
    });

    it('should not update the costCode and quantity for more bom lines', () => {
      mockTranslateObject('procurementProjects.updateBomLinesFailure', 'The bom lines were not updated');
      projectsFacade.selectedBomLines$ = of(['id-1', 'id-2']);

      fixture.detectChanges();
      component.onUpdateEvent();

      isUpdatedBomLinesFailure.next(true);
      isUpdatedBomLinesFailure.next(true);

      expect(component.showSpinner).toEqual(false);
      expect(projectsFacade.updateBomLines).toHaveBeenCalled();
      expect(component.close.emit).not.toHaveBeenCalled();
      expect(component.editCompleted.emit).not.toHaveBeenCalled();
      expect(component.costCodeControl.value).toEqual('cost-code-value');
      expect(component.quantityControl.value).toEqual('quantity-value');
      expect(toastService.error).toHaveBeenCalledWith('The bom lines were not updated', null, 1200);
    });

    it('should update the costCode and quantity for a bom line', () => {
      mockTranslateObject('procurementProjects.updateBomLineSuccess', 'The bom line was updated');

      component.onUpdateEvent();
      isUpdatedBomLinesSuccess.next(true);

      expect(component.showSpinner).toEqual(false);
      expect(projectsFacade.updateBomLines).toHaveBeenCalled();
      expect(component.close.emit).toHaveBeenCalled();
      expect(component.editCompleted.emit).toHaveBeenCalled();
      expect(component.costCodeControl.value).toEqual(null);
      expect(component.quantityControl.value).toEqual(null);
      expect(toastService.success).toHaveBeenCalledWith('The bom line was updated', null, 1200);
    });

    it('should update only the costCode for a bom line', () => {
      mockTranslateObject('procurementProjects.updateBomLineSuccess', 'The bom line was updated');

      component.quantityControl.setValue('');
      component.onUpdateEvent();
      isUpdatedBomLinesSuccess.next(true);

      expect(projectsFacade.updateBomLines).toHaveBeenCalled();
      expect(component.showSpinner).toEqual(false);
      expect(component.close.emit).toHaveBeenCalled();
      expect(component.editCompleted.emit).toHaveBeenCalled();
      expect(component.costCodeControl.value).toEqual(null);
      expect(component.quantityControl.value).toEqual(null);
      expect(toastService.success).toHaveBeenCalledWith('The bom line was updated', null, 1200);
    });

    it('should update only the quantity for a bom line', () => {
      mockTranslateObject('procurementProjects.updateBomLineSuccess', 'The bom line was updated');

      component.costCodeControl.setValue('');
      component.onUpdateEvent();
      isUpdatedBomLinesSuccess.next(true);

      expect(component.showSpinner).toEqual(false);
      expect(projectsFacade.updateBomLines).toHaveBeenCalled();
      expect(component.close.emit).toHaveBeenCalled();
      expect(component.editCompleted.emit).toHaveBeenCalled();
      expect(component.costCodeControl.value).toEqual(null);
      expect(component.quantityControl.value).toEqual(null);
      expect(toastService.success).toHaveBeenCalledWith('The bom line was updated', null, 1200);
    });

    it('should not update the costCode and quantity for a bom line', () => {
      mockTranslateObject('procurementProjects.updateBomLineFailure', 'The bom line was not updated');

      component.costCodeControl.setValue('cost-code-value');
      component.quantityControl.setValue('quantity-value');
      component.onUpdateEvent();

      isUpdatedBomLinesFailure.next(true);

      expect(projectsFacade.updateBomLines).toHaveBeenCalled();
      expect(component.showSpinner).toEqual(false);
      expect(component.close.emit).not.toHaveBeenCalled();
      expect(component.editCompleted.emit).not.toHaveBeenCalled();
      expect(component.costCodeControl.value).toEqual('cost-code-value');
      expect(component.quantityControl.value).toEqual('quantity-value');
      expect(toastService.error).toHaveBeenCalledWith('The bom line was not updated', null, 1200);
    });
  });
});
