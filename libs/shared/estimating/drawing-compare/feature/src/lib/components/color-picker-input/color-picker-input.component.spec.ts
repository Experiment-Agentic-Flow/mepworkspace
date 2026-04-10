import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ColorPickerInputComponent } from './color-picker-input.component';

describe('ColorPickerInputComponent', () => {
  let component: ColorPickerInputComponent;
  let fixture: ComponentFixture<ColorPickerInputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ColorPickerInputComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ColorPickerInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('default inputs', () => {
    it('should default color to #000000', () => {
      expect(component.color).toBe('#000000');
    });

    it('should default disabled to false', () => {
      expect(component.disabled).toBe(false);
    });

    it('should default cpPosition to bottom-left', () => {
      expect(component.cpPosition).toBe('bottom-left');
    });

    it('should default presetColors to the built-in palette (20 entries)', () => {
      expect(component.presetColors.length).toBe(20);
    });
  });

  describe('displayColor', () => {
    it('should return the input color when not disabled', () => {
      component.color = '#FF0000';
      component.disabled = false;
      expect(component.displayColor).toBe('#FF0000');
    });

    it('should return disabledColor (#CBCDD6) when disabled is true', () => {
      component.color = '#FF0000';
      component.disabled = true;
      expect(component.displayColor).toBe('#CBCDD6');
    });
  });

  describe('onColorPickerChange()', () => {
    it('should emit colorChange with the new color when not disabled', () => {
      component.disabled = false;
      jest.spyOn(component.colorChange, 'emit');
      component.onColorPickerChange('#AABBCC');
      expect(component.colorChange.emit).toHaveBeenCalledWith('#AABBCC');
    });

    it('should not emit colorChange when disabled is true', () => {
      component.disabled = true;
      jest.spyOn(component.colorChange, 'emit');
      component.onColorPickerChange('#AABBCC');
      expect(component.colorChange.emit).not.toHaveBeenCalled();
    });
  });
});
