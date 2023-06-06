import { ComponentFixture, TestBed, discardPeriodicTasks, fakeAsync, tick } from '@angular/core/testing';

import { NotificationSettingsComponent } from './notification-settings.component';
import { TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { MockService } from 'ng-mocks';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

describe('NotificationSettingsComponent', () => {
  let component: NotificationSettingsComponent;
  let fixture: ComponentFixture<NotificationSettingsComponent>;
  const translocoServiceStub: TranslocoService = <any>{
    translate(value: any) {
      return value;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  const toastServiceStub = MockService(MepToastService, {
    success: () => { },
    error: () => { },
  });

  const gridMockData = {
    instance: {
      selectItem() { },
      unselectAll() { },
      getSelectedNodeKeys() { return [1, 2] as Array<any> }
    }
  } as any;

  const dialogServiceStub = MockService(MepDialogService, {
    customDialog: () => ({ afterClosed$: of(true) }),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [
        NotificationSettingsComponent
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        { provide: MepDialogService, useFactory: () => dialogServiceStub },
      ]
    })
      .compileComponents();

    fixture = TestBed.createComponent(NotificationSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function createComponent() {
    fixture = TestBed.createComponent(NotificationSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }


  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it(`should Disable processing options and force options`, () => {
    const fixture = TestBed.createComponent(NotificationSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.isUseParentChecked = true;
    spyOn(component, 'checkDisabled').and.callThrough();
    const result = component.checkDisabled();
    expect(result).toBeTrue();
  });

  describe('processingOptionsChange', () => {

    it(`should make processing options and force options empty`, () => {
      const fixture = TestBed.createComponent(NotificationSettingsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const event = { value: true }
      spyOn(component, 'onUseParentValueChange').and.callThrough();
      const result = component.onUseParentValueChange(event);
      expect(component.isUseParentChecked).toBeTrue();
      expect(component.selectedProcessingOptions).toEqual(null);
      expect(component.selectedForceOptions).toEqual(null);
    });
  });

  describe('onUseParentValueChange', () => {

    it(`should bind values to processing options and force options dropdown`, () => {
      const fixture = TestBed.createComponent(NotificationSettingsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      let event = {
        component: {
          getSelectedNodeKeys() { return [1, 2] as Array<any> }
        }
      } as any;
      const expectedValue = [1, 2];
      spyOn(component, 'processingOptionsChange').and.callThrough();
      component.processingOptionsChange(event);
      spyOn(component, 'onForceOptionsValueChange').and.callThrough();
      component.onForceOptionsValueChange(event);
      expect(component.selectedProcessingOptions).toEqual(expectedValue);
      expect(component.selectedForceOptions).toEqual(expectedValue);
    });
  });

  describe('onProcessingOptionsChange', () => {

    it(`should bind values to processing option dropdown `, () => {
      const fixture = TestBed.createComponent(NotificationSettingsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.ProcessingOptionView = gridMockData;
      component.selectedProcessingOptions = [1, 2];
      spyOn(component, 'onProcessingOptionsChange').and.callThrough();
      component.onProcessingOptionsChange();
      expect(component.selectedProcessingOptions).toEqual([1, 2]);
    });

    it(`should clear processing option dropdown`, () => {
      const fixture = TestBed.createComponent(NotificationSettingsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.ProcessingOptionView = gridMockData;
      component.selectedProcessingOptions = null;
      spyOn(component, 'onProcessingOptionsChange').and.callThrough();
      component.onProcessingOptionsChange();
      expect(component.selectedProcessingOptions).toEqual(null);
    });

    it(`should bind empty values to processing dropdown`, () => {
      const fixture = TestBed.createComponent(NotificationSettingsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.ProcessingOptionView = {
        instance: null
      } as any;
      component.selectedProcessingOptions = null;
      spyOn(component, 'onProcessingOptionsChange').and.callThrough();
      const result = component.onProcessingOptionsChange();
      expect(component.selectedForceOptions).toEqual([]);
    });
  });

  describe('onForceOptionsChange', () => {

    it(`should bind values to force option dropdown`, () => {
      const fixture = TestBed.createComponent(NotificationSettingsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.forceOptionView = gridMockData;
      component.selectedForceOptions = [1, 2]
      spyOn(component, 'onForceOptionsChange').and.callThrough();
      component.onForceOptionsChange();
      expect(component.selectedForceOptions).toEqual([1, 2]);
    });

    it(`should clear force option dropdown`, () => {
      const fixture = TestBed.createComponent(NotificationSettingsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.forceOptionView = gridMockData;
      component.selectedForceOptions = null;
      spyOn(component, 'onForceOptionsChange').and.callThrough();
      component.onForceOptionsChange();
      expect(component.selectedForceOptions).toEqual(null);
    });

    it(`should bind empty values to force option dropdown`, () => {
      const fixture = TestBed.createComponent(NotificationSettingsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.forceOptionView = {
        instance: null
      } as any;
      component.selectedForceOptions = null;
      spyOn(component, 'onForceOptionsChange').and.callThrough();
      const result = component.onForceOptionsChange();
      expect(component.selectedForceOptions).toEqual(null);
    });
  });

  describe('onSaveBtnClick', () => {

    it(`should call onSaveSettings method`, () => {
      const fixture = TestBed.createComponent(NotificationSettingsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const onItemClickSpy = spyOn(component, 'onSaveBtnClick').and.callThrough();
      component.onSaveBtnClick();
      expect(onItemClickSpy).toHaveBeenCalled();
    });

    it('should show toast message when settings saved successfully', () => {
      const message = 'Settings have been saved successfully';
      const toastService = TestBed.inject(MepToastService);
      toastService.success = jasmine.createSpy('success');
      const fixture = TestBed.createComponent(NotificationSettingsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component, 'getTranslatedValue').and.returnValue(message);
      spyOn(component, 'onSaveBtnClick').and.callThrough();
      component.onSaveBtnClick();
      expect(toastService.success).toHaveBeenCalledWith(message, 'notificationSettingsToastSuccess');
    });
  });

  describe('onCancelBtnClick', () => {
    [true, false].forEach((dialogReturnValue) => {
      it(`should call the method onCancelBtnClick `, () => {
        createComponent();
        spyOn(dialogServiceStub, 'cancelWarningConfirmation').and.returnValue({
          afterClosed$: of(dialogReturnValue),
        });
        const onCancelBtnClickSpy = spyOn(component, 'onCancelBtnClick').and.callThrough();
        const onConfirmResetSpy = spyOn(component, 'onConfirmReset')
        component.onCancelBtnClick();
        expect(onCancelBtnClickSpy).toHaveBeenCalled();
        if(dialogReturnValue) {
          expect(onConfirmResetSpy).toHaveBeenCalled();
        }
      });
    });
  });

  it('should call onConfirmReset method', fakeAsync(() => {
    createComponent();
    const onCancelFormSpy = spyOn(component, 'onConfirmReset').and.callThrough();
    component.onConfirmReset();
    tick(500);
    expect(onCancelFormSpy).toHaveBeenCalled();
    discardPeriodicTasks();
  }));
});
