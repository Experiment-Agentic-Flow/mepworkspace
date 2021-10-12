import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ChipComponent } from './chip.component';

describe('ChipComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ChipComponent],
    }).compileComponents();
  });

  beforeEach(() => {});

  it('should create', () => {
    const fixture = TestBed.createComponent(ChipComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('Chip configuration', () => {
    it('should display the chip using the given inputs', () => {
      const fixture = TestBed.createComponent(ChipComponent);
      const component = fixture.componentInstance;
      component.id = 'chip1';
      component.text = 'This is a test';
      component.backgroundColor = 'green';
      component.color = 'white';
      fixture.detectChanges();

      const chip = fixture.debugElement.query(By.css('#chip1_chip')).nativeElement;

      expect(chip.style.color).toEqual('white');
      expect(chip.style.backgroundColor).toEqual('green');
      expect(chip.style.borderColor).toEqual('green');
      expect(chip.innerHTML).toContain('This is a test');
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

      const clearChipSpy = spyOn(component.clearButtonClicked, 'emit');
      fixture.debugElement.query(By.css('#clearChipBtn')).nativeElement.click();

      expect(clearChipSpy).toHaveBeenCalledWith('chip1');
    });
  });
});
