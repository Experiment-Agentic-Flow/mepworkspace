import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DateTimeInputComponent } from '../datetime-input/datetime-input.component';
import { DateTimeFormats } from '@hcworkspace/ecui/utils-common';

describe(DateTimeInputComponent.name, () => {
    let component: DateTimeInputComponent;
    let fixture: ComponentFixture<DateTimeInputComponent>;
    let dateTimeFormats = new DateTimeFormats(undefined);

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: []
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

    it('should ngOnInit', () => {
      component.showDate = true;
      component.showTime = false;
      component.ngOnInit();
      expect(component.wijmoFormat).toBe(dateTimeFormats.wijmoDateControlFormat);

      component.showDate = false;
      component.showTime = true;
      component.ngOnInit();
      expect(component.wijmoFormat).toBe(dateTimeFormats.wijmoTimeControlFormat);

      component.showDate = true;
      component.showTime = true;
      component.ngOnInit();
      expect(component.wijmoFormat).toBe(dateTimeFormats.wijmoDateAndTimeControlFormat);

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
