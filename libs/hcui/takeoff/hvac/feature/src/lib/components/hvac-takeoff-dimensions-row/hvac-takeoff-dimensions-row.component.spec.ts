import { TestBed, waitForAsync } from '@angular/core/testing';
import { HvacTakeoffDimensionsRowComponent } from './hvac-takeoff-dimensions-row.component';
import { MockComponent } from 'ng-mocks';
import { DxNumberBoxComponent } from 'devextreme-angular';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('HvacTakeoffDimensionsRowComponent', () => {
  const translocoServiceStub: TranslocoService = <any>{
    translate(item) {
      return item;
    },
  };
  
  beforeEach(waitForAsync(() => {
    
    TestBed.configureTestingModule({      
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [
        HvacTakeoffDimensionsRowComponent, 
        MockComponent(DxNumberBoxComponent),
      ],
      providers: [
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(HvacTakeoffDimensionsRowComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('validate', () => {
    it('should invalidate the control if untouched', () => {
      const fixture = TestBed.createComponent(HvacTakeoffDimensionsRowComponent);
      const component = fixture.componentInstance;

      const errors = component.validate(<any>{touched: false})      
      const errorsAsString = JSON.stringify(errors)
      
      expect(errorsAsString).toEqual('{"default":null}');
    });

    it('should not return an error if validate is called after a value change and dimension1 is within the min and max parameters', () => {
      const fixture = TestBed.createComponent(HvacTakeoffDimensionsRowComponent);
      const component = fixture.componentInstance;
      component.dimension1Min = 1;
      component.dimension1Max = 99
      component.dimension1 = 82;

      const errors = component.validate(<any>{touched: true});    
      const errorsAsString = JSON.stringify(errors);
      
      expect(errorsAsString).toEqual('{}');
    });

    it('should invalidate the control if validate is called after a value change and dimension1 is less than the min value', () => {
      const fixture = TestBed.createComponent(HvacTakeoffDimensionsRowComponent);
      const component = fixture.componentInstance;
      component.dimension1Min = 13;
      component.dimension1 = 12;

      const errors = component.validate(<any>{touched: true})      
      const errorsAsString = JSON.stringify(errors);
      
      expect(errorsAsString).toEqual('{"validationMessage1":"en.hvacTakeoffFeature.dimensionRowComponment.minMaxError"}');
    });

    it('should invalidate the control if validate is called after a value change and dimension1 is greater than the max value', () => {
      const fixture = TestBed.createComponent(HvacTakeoffDimensionsRowComponent);
      const component = fixture.componentInstance;
      component.dimension1Max = 1000;
      component.dimension1 = 10001;

      const errors = component.validate(<any>{touched: true})      
      const errorsAsString = JSON.stringify(errors);
      
      expect(errorsAsString).toEqual('{"validationMessage1":"en.hvacTakeoffFeature.dimensionRowComponment.minMaxError"}');
    });

    it('should invalidate the control if validate is called after a value change and dimension2 is less than the min value', () => {
      const fixture = TestBed.createComponent(HvacTakeoffDimensionsRowComponent);
      const component = fixture.componentInstance;
      component.dimension2Min = 13;
      component.dimension2 = 12;

      const errors = component.validate(<any>{touched: true})      
      const errorsAsString = JSON.stringify(errors);
      
      expect(errorsAsString).toEqual('{"validationMessage2":"en.hvacTakeoffFeature.dimensionRowComponment.minMaxError"}');
    });

    it('should invalidate the control if validate is called after a value change and dimension2 is greater than the max value', () => {
      const fixture = TestBed.createComponent(HvacTakeoffDimensionsRowComponent);
      const component = fixture.componentInstance;
      component.dimension2Max = 1000;
      component.dimension2 = 10001;

      const errors = component.validate(<any>{touched: true})      
      const errorsAsString = JSON.stringify(errors);
      
      expect(errorsAsString).toEqual('{"validationMessage2":"en.hvacTakeoffFeature.dimensionRowComponment.minMaxError"}');
    });
  });

  describe('dimension1Changed', () => {
    it('should mark the control as touched and fire the onchange event', () => {
      const fixture = TestBed.createComponent(HvacTakeoffDimensionsRowComponent);
      const component = fixture.componentInstance;
      component.label1 = "testLabel1"
      spyOn(component, "onChange");
      spyOn(component, "markAsTouched");

      component.dimension1Changed({value: 23})

      expect(component.onChange).toHaveBeenCalledWith({label: "testLabel1", value: 23})
      expect(component.markAsTouched).toHaveBeenCalled();
    });
  });

  describe('dimension2Changed', () => {
    it('should mark the control as touched and fire the onchange event', () => {
      const fixture = TestBed.createComponent(HvacTakeoffDimensionsRowComponent);
      const component = fixture.componentInstance;
      component.label2 = "testLabel2"
      spyOn(component, "onChange");
      spyOn(component, "markAsTouched");

      component.dimension2Changed({value: 52})

      expect(component.onChange).toHaveBeenCalledWith({label: "testLabel2", value: 52});
      expect(component.markAsTouched).toHaveBeenCalled();
    });
  });

  describe('writeValue', () => {
    it('should set dimension1', () => {
      const fixture = TestBed.createComponent(HvacTakeoffDimensionsRowComponent);
      const component = fixture.componentInstance;
      component.dimension1 = 0;

      component.writeValue(25);

      expect(component.dimension1).toEqual(25);
    });
  });

  describe('registerOnChange', () => {
    it('should set the onchange value', () => {
      const fixture = TestBed.createComponent(HvacTakeoffDimensionsRowComponent);
      const component = fixture.componentInstance;
      const onChangeSpy = jasmine.createSpy('onChange');
      component.label2 = "testLabel2"
      
      component.registerOnChange(onChangeSpy);
      fixture.detectChanges();
      component.dimension2Changed({value: 52})

      expect(onChangeSpy).toHaveBeenCalledWith({label: "testLabel2", value: 52});
    });
  });

  describe('registerOnTouched', () => {
    it('should register the ontouched method', () => {
      const onTouchSpy = jasmine.createSpy('onTouch');
      const fixture = TestBed.createComponent(HvacTakeoffDimensionsRowComponent);
      const component = fixture.componentInstance;

      component.registerOnTouched(onTouchSpy);
      component.dimension2Changed({value: 52})

      expect(onTouchSpy).toHaveBeenCalled();
    });
  });

  describe('registerOnTouched', () => {
    it('should register the ontouched method', () => {
      const onTouchSpy = jasmine.createSpy('onTouch');
      const fixture = TestBed.createComponent(HvacTakeoffDimensionsRowComponent);
      const component = fixture.componentInstance;

      component.registerOnTouched(onTouchSpy);
      component.dimension2Changed({value: 52})

      expect(onTouchSpy).toHaveBeenCalled();
    });
  });


 
 

});
