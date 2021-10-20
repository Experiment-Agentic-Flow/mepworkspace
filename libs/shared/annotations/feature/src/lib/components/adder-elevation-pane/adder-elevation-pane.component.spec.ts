import { async, ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AdderElevationPaneComponent } from './adder-elevation-pane.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@ngneat/transloco-locale';
import { DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { using } from 'jasmine-test-cases';
import { By } from '@angular/platform-browser';
import { MockDirective } from 'ng-mocks';
import { TwoDigitDecimalNumberDirective } from './two-digit-decimal-number.directive';


describe('AdderElevationPaneComponent', () => {
  let component: AdderElevationPaneComponent;
  let fixture: ComponentFixture<AdderElevationPaneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        FormsModule, 
        ReactiveFormsModule, 
        DxTooltipModule,
        DxTemplateModule
      ],
      declarations: [ 
        AdderElevationPaneComponent,
        MockDirective(TwoDigitDecimalNumberDirective)
       ],
       providers:[
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
       ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdderElevationPaneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  
  describe('ngOnInit()', () => {
    it('should initialise form value for adderElevation form group', () => {     
      const adderElevationFormGroup = component.adderElevationForm;
      
      expect(adderElevationFormGroup.value).toEqual({ adderElevationValue: 0 });
    });
  });

  describe('form validators', () => {
    it('should error if no value entered', async () => {      
      const formElement: HTMLInputElement = fixture.debugElement.nativeElement.
                                              querySelector('#adderInput');
      formElement.value = "";
      formElement.dispatchEvent(new Event('input'));
      fixture.detectChanges();

      fixture.whenStable().then(() => {
        const adderElevationFormGroup = component.adderElevationForm.get('adderElevationValue');    

        expect(adderElevationFormGroup.errors).not.toBeNull();
        expect(adderElevationFormGroup.errors.required).toBeTruthy();         
      });
    });

    using
    .cases([0.00], [-12.32])
      .it('should cause validation errors if an invalid value is entered and disable the commit button', async (inputValue) => {      
        const formElement: HTMLInputElement = fixture.debugElement.nativeElement.querySelector('#adderInput');
        const commitButton: HTMLInputElement = fixture.debugElement.nativeElement.querySelector('#commitButton');

        formElement.value = inputValue;
        formElement.dispatchEvent(new Event('input'));
       
        fixture.whenStable().then(() => {
          expect(commitButton.disabled).toEqual(true);
          expect(component.adderElevationForm.valid).toEqual(false);         
        });
      });

      using
      .cases([0.01], [15.45])
        .it('should not cause validation errors if a valid value is entered and enable the commit button', async (inputValue) => {      
          const formElement: HTMLInputElement = fixture.debugElement.nativeElement.querySelector('#adderInput');
          const commitButton: HTMLInputElement = fixture.debugElement.nativeElement.querySelector('#commitButton');

          formElement.value = inputValue;
          formElement.dispatchEvent(new Event('input'));
        
          fixture.whenStable().then(() => {
            expect(commitButton.disabled).toEqual(true);
            expect(component.adderElevationForm.valid).toEqual(true);         
          });
        });
   });

  describe('onSubmit()', () => {
    it('should set the paneOpen to false and emit valueSubmitted with the value of the adder input control', () => {      
      spyOn(component.valueSubmitted, 'emit');
      component.paneOpen = true;
      const adderValueFormControl = component.adderElevationForm.get('adderElevationValue');
      adderValueFormControl.setValue(25.06);
      component.onSubmit();

      expect(component.paneOpen).toEqual(false);
      expect(component.valueSubmitted.emit).toHaveBeenCalledWith(25.06);
    });
  });

  describe('Commit Button', () => {
    it('should call onSubmit() when clicked', waitForAsync(() => {
      spyOn(component, 'onSubmit');
      const buttonElement = fixture.debugElement.query(By.css('#commitButton'));
  
      buttonElement.triggerEventHandler('click', null);
      fixture.detectChanges();
  
      fixture.whenStable().then(() => {
        expect(component.onSubmit).toHaveBeenCalled();
      });
    }));
  });

});
