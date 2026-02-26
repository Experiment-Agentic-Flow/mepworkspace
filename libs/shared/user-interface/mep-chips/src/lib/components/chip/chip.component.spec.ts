import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { ChipComponent } from './chip.component';

describe('ChipComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ChipComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ChipComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('Chip configuration', () => {
    it('should display the chip using the given text', () => {
      const fixture = TestBed.createComponent(ChipComponent);
      const component = fixture.componentInstance;
      component.id = 'chip1';
      component.text = 'This is a test';
      fixture.detectChanges();

      const chip = fixture.debugElement.query(By.css('#chip1_chip')).nativeElement;

      expect(chip.innerHTML).toContain('This is a test');
    });

    it('should display the chip using the given font color', () => {
      const fixture = TestBed.createComponent(ChipComponent);
      const component = fixture.componentInstance;
      component.id = 'chip1';
      component.color = 'white';
      fixture.detectChanges();

      const chip = fixture.debugElement.query(By.css('#chip1_chip')).nativeElement;

      expect(chip.style.color).toEqual('white');
    });

    it('should display the chip using the given background color', () => {
      const fixture = TestBed.createComponent(ChipComponent);
      const component = fixture.componentInstance;
      component.id = 'chip1';
      component.backgroundColor = 'green';
      fixture.detectChanges();

      const chip = fixture.debugElement.query(By.css('#chip1_chip')).nativeElement;

      expect(chip.style.backgroundColor).toEqual('green');
    });

    it('should display the chip using the correct border when the borderColor input is empty', () => {
      const fixture = TestBed.createComponent(ChipComponent);
      const component = fixture.componentInstance;
      component.id = 'chip1';
      component.borderColor = '';
      component.backgroundColor = 'green';
      fixture.detectChanges();

      const chip = fixture.debugElement.query(By.css('#chip1_chip')).nativeElement;

      expect(chip.style.borderColor).toEqual('green');
    });

    it('should display the chip using the correct border when the borderColor input is not empty', () => {
      const fixture = TestBed.createComponent(ChipComponent);
      const component = fixture.componentInstance;
      component.id = 'chip1';
      component.borderColor = 'red';
      component.backgroundColor = 'green';
      fixture.detectChanges();

      const chip = fixture.debugElement.query(By.css('#chip1_chip')).nativeElement;

      expect(chip.style.borderColor).toEqual('red');
    });
  });

  describe('Clear button', () => {
    it('should show the clear chip button when showClearButton is true', () => {
      const fixture = TestBed.createComponent(ChipComponent);
      const component = fixture.componentInstance;
      component.showClearButton = true;
      fixture.detectChanges();

      const clearButton = fixture.debugElement.query(By.css('#clearChipBtn'));

      expect(clearButton).toBeTruthy();
    });

    it('should NOT show the clear chip button when showClearButton is false', () => {
      const fixture = TestBed.createComponent(ChipComponent);
      const component = fixture.componentInstance;
      component.showClearButton = false;
      fixture.detectChanges();

      const clearButton = fixture.debugElement.query(By.css('#clearChipBtn'));

      expect(clearButton).toBeFalsy();
    });

    it('should emit the clearButtonClicked event when the clear chip button is clicked', () => {
      const fixture = TestBed.createComponent(ChipComponent);
      const component = fixture.componentInstance;
      component.id = 'chip1';
      fixture.detectChanges();

      const clearChipSpy = jest.spyOn(component.clearButtonClicked, 'emit');
      fixture.debugElement.query(By.css('#clearChipBtn')).nativeElement.click();

      expect(clearChipSpy).toHaveBeenCalledWith('chip1');
    });
  });
});
