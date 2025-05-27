import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DateTimeInputComponent } from '../datetime-input/datetime-input.component';
import { DateTimeFormats } from '@hcworkspace/ecui/utils-common';
import { WjInputDate, WjInputDateTime, WjInputTime } from '@mescius/wijmo.angular2.input';
import { MockComponent } from 'ng-mocks';
import { SimpleChange, SimpleChanges } from '@angular/core';

describe(DateTimeInputComponent.name, () => {
    let component: DateTimeInputComponent;
    let fixture: ComponentFixture<DateTimeInputComponent>;
    let dateTimeFormats = new DateTimeFormats(undefined);

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [],
        declarations: [DateTimeInputComponent, MockComponent(WjInputDate), MockComponent(WjInputDateTime), MockComponent(WjInputTime)],
      }).compileComponents();
    });
    beforeEach(() => {
      fixture = TestBed.createComponent(DateTimeInputComponent);
      component = fixture.componentInstance;
;
      fixture.detectChanges();
    });
  
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should ngOnChanges', () => {
      let dateValue = new Date();
      let simpleChange = new SimpleChange(undefined, dateValue, false);
      let simpleChanges1: SimpleChanges = { something: simpleChange };
      let simpleChanges2: SimpleChanges = { dateTimeValue: simpleChange };
      component.dateTimeValue = undefined;
      component.ngOnChanges(simpleChanges1);
      expect(component.dateTimeValue).toBeUndefined();
      component.ngOnChanges(simpleChanges2);
      expect(component.dateTimeValue).toBe(dateValue);
    });

    it('should ngOnInit', () => {
      component.showDate = true;
      component.showTime = false;
      component.showShort = false;
      component.ngOnInit();
      expect(component.wijmoFormat).toBe(dateTimeFormats.wijmoDateControlFormat);
      component.showShort = true;
      component.ngOnInit();
      expect(component.wijmoFormat).toBe(dateTimeFormats.wijmoDateControlFormatShort);

      component.showDate = false;
      component.showTime = true;
      component.showShort = false;
      component.ngOnInit();
      expect(component.wijmoFormat).toBe(dateTimeFormats.wijmoTimeControlFormat);
      component.showShort = true;
      component.ngOnInit();
      expect(component.wijmoFormat).toBe(dateTimeFormats.wijmoTimeControlFormatShort);

      component.showDate = true;
      component.showTime = true;
      component.showShort = false;
      component.ngOnInit();
      expect(component.wijmoFormat).toBe(dateTimeFormats.wijmoDateAndTimeControlFormat);
      component.showShort = true;
      component.ngOnInit();
      expect(component.wijmoFormat).toBe(dateTimeFormats.wijmoDateAndTimeControlFormatShort);

      component.showDate = false;
      component.showTime = false;
      component.ngOnInit();
      expect(component.showDate).toBe(true);

    });

    it('should lostFocus', () => {
      component.isDroppedDownChanging = true;
      component.lostFocus();
      expect(component.isDroppedDownChanging).toBe(false);
    });

    it('should isDroppedDown', () => {
      component.isDroppedDownChanging = true;
      component.isDroppedDown();
      expect(component.isDroppedDownChanging).toBe(false);
    });    

    it('should valueChanged', () => {
      component.dateTimeValueInOut = new Date();
      component.dateTimeValueInitialISO = "nothing";
      component.valueChanged();
      expect(component.dateTimeValueInitialISO).toBe(component.dateTimeValueInOut.toISOString());
    }); 

});
