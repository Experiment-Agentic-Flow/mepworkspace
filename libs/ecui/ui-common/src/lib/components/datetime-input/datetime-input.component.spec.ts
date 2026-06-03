import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DateTimeInputComponent } from '../datetime-input/datetime-input.component';
import { DateTimeFormats } from '@hcworkspace/ecui/utils-common';
import { SimpleChange, SimpleChanges, provideZoneChangeDetection } from '@angular/core';

describe(DateTimeInputComponent.name, () => {
  let component: DateTimeInputComponent;
  let fixture: ComponentFixture<DateTimeInputComponent>;
  let dateTimeFormats: DateTimeFormats;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DateTimeInputComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(DateTimeInputComponent);
    component = fixture.componentInstance;
    dateTimeFormats = component.dateTimeFormats;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnChanges', () => {
    it('should not update dateTimeValue when the change key is not dateTimeValue', () => {
      const dateValue = new Date();
      const simpleChange = new SimpleChange(undefined, dateValue, false);
      const changes: SimpleChanges = { something: simpleChange };
      const existingDate = new Date('2024-01-01T00:00:00.000Z');
      component.dateTimeValue = undefined;
      component.dateTimeValueInOut = existingDate;
      component.dateTimeValueInitialISO = 'existing-iso';
      component.ngOnChanges(changes);
      expect(component.dateTimeValue).toBeUndefined();
      expect(component.dateTimeValueInOut).toBe(existingDate);
      expect(component.dateTimeValueInitialISO).toBe('existing-iso');
    });

    it('should update dateTimeValue, dateTimeValueInOut, and dateTimeValueInitialISO when dateTimeValue changes to a valid date', () => {
      const dateValue = new Date('2024-01-15T10:00:00.000Z');
      const simpleChange = new SimpleChange(undefined, dateValue, false);
      const changes: SimpleChanges = { dateTimeValue: simpleChange };
      component.ngOnChanges(changes);
      expect(component.dateTimeValue).toBe(dateValue);
      expect(component.dateTimeValueInOut).toBe(dateValue);
      expect(component.dateTimeValueInitialISO).toBe(dateValue.toISOString());
    });

    it('should set dateTimeValueInitialISO to undefined when dateTimeValue changes to undefined', () => {
      const simpleChange = new SimpleChange(new Date(), undefined, false);
      const changes: SimpleChanges = { dateTimeValue: simpleChange };
      component.ngOnChanges(changes);
      expect(component.dateTimeValue).toBeUndefined();
      expect(component.dateTimeValueInitialISO).toBeUndefined();
      expect(component.dateTimeValueInOut).toBeUndefined();
    });
  });

  describe('ngOnInit', () => {
    it('should set wijmoFormat to wijmoDateControlFormat when showDate is true and showTime is false', () => {
      component.showDate = true;
      component.showTime = false;
      component.showShort = false;
      component.ngOnInit();
      expect(component.wijmoFormat).toBe(dateTimeFormats.wijmoDateControlFormat);
    });

    it('should set wijmoFormat to wijmoDateControlFormatShort when showDate is true, showTime is false, and showShort is true', () => {
      component.showDate = true;
      component.showTime = false;
      component.showShort = true;
      component.ngOnInit();
      expect(component.wijmoFormat).toBe(dateTimeFormats.wijmoDateControlFormatShort);
    });

    it('should set wijmoFormat to wijmoTimeControlFormat when showDate is false and showTime is true', () => {
      component.showDate = false;
      component.showTime = true;
      component.showShort = false;
      component.ngOnInit();
      expect(component.wijmoFormat).toBe(dateTimeFormats.wijmoTimeControlFormat);
    });

    it('should set wijmoFormat to wijmoTimeControlFormatShort when showDate is false, showTime is true, and showShort is true', () => {
      component.showDate = false;
      component.showTime = true;
      component.showShort = true;
      component.ngOnInit();
      expect(component.wijmoFormat).toBe(dateTimeFormats.wijmoTimeControlFormatShort);
    });

    it('should set wijmoFormat to wijmoDateAndTimeControlFormat when both showDate and showTime are true', () => {
      component.showDate = true;
      component.showTime = true;
      component.showShort = false;
      component.ngOnInit();
      expect(component.wijmoFormat).toBe(dateTimeFormats.wijmoDateAndTimeControlFormat);
    });

    it('should set wijmoFormat to wijmoDateAndTimeControlFormatShort when showDate, showTime, and showShort are all true', () => {
      component.showDate = true;
      component.showTime = true;
      component.showShort = true;
      component.ngOnInit();
      expect(component.wijmoFormat).toBe(dateTimeFormats.wijmoDateAndTimeControlFormatShort);
    });

    it('should force showDate to true when both showDate and showTime are false', () => {
      component.showDate = false;
      component.showTime = false;
      component.ngOnInit();
      expect(component.showDate).toBe(true);
      expect(component.wijmoFormat).toBe(dateTimeFormats.wijmoDateControlFormat);
    });

    it('should set dateTimeValueInitialISO from dateTimeValue when it is provided', () => {
      const dateValue = new Date('2024-03-01T08:00:00.000Z');
      component.showDate = true;
      component.showTime = false;
      component.showShort = false;
      component.dateTimeValue = dateValue;
      component.ngOnInit();
      expect(component.dateTimeValueInitialISO).toBe(dateValue.toISOString());
      expect(component.wijmoFormat).toBe(dateTimeFormats.wijmoDateControlFormat);
    });
  });

  describe('valueChanged', () => {
    it('should update dateTimeValueInitialISO, dateTimeValue, and emit the new date when the value has changed', () => {
      const newDate = new Date('2024-06-01T12:00:00.000Z');
      component.dateTimeValueInOut = newDate;
      component.dateTimeValueInitialISO = 'different-value';
      const emitSpy = jest.spyOn(component.dateTimeValueChanged, 'emit');
      component.valueChanged();
      expect(component.dateTimeValueInitialISO).toBe(newDate.toISOString());
      expect(component.dateTimeValue).toBe(newDate);
      expect(emitSpy).toHaveBeenCalledWith(newDate);
    });

    it('should not emit and should not update state when the value has not changed', () => {
      const existingDate = new Date('2024-06-01T12:00:00.000Z');
      component.dateTimeValueInOut = existingDate;
      component.dateTimeValueInitialISO = existingDate.toISOString();
      component.dateTimeValue = existingDate;
      const emitSpy = jest.spyOn(component.dateTimeValueChanged, 'emit');
      component.valueChanged();
      expect(emitSpy).not.toHaveBeenCalled();
      expect(component.dateTimeValue).toBe(existingDate);
      expect(component.dateTimeValueInitialISO).toBe(existingDate.toISOString());
    });
  });

});
