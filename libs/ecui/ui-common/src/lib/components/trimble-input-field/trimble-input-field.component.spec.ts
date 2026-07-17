import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TrimbleInputFieldComponent } from './trimble-input-field.component';

describe('TrimbleInputFieldComponent', () => {
  let component: TrimbleInputFieldComponent;
  let fixture: ComponentFixture<TrimbleInputFieldComponent>;

  const createComponent = (inputs: Partial<TrimbleInputFieldComponent> = {}) => {
    fixture = TestBed.createComponent(TrimbleInputFieldComponent);
    component = fixture.componentInstance;
    Object.assign(component, inputs);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [TrimbleInputFieldComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      createComponent();
      expect(component).toBeTruthy();
    });
  });

  describe('error class behavior', () => {
    it('should append "--errors " to className when errorText is an empty string', () => {
      createComponent({ className: '', errorText: '' });

      expect(component.className).toEqual('--errors ');
    });

    it('should append "--errors " to className and render error div when errorText is a non-empty string', () => {
      createComponent({ className: '', errorText: 'Required field' });

      expect(component.className).toEqual('--errors ');
      const errorDiv = fixture.debugElement.query(By.css('.invalid-feedback'));
      expect(errorDiv).toBeTruthy();
      expect(errorDiv.nativeElement.textContent.trim()).toEqual('Required field');
    });

    it('should preserve an existing className and append "--errors " when errorText is provided', () => {
      createComponent({ className: 'base-class ', errorText: 'Invalid value' });

      expect(component.className).toEqual('base-class --errors ');
      const errorDiv = fixture.debugElement.query(By.css('.invalid-feedback'));
      expect(errorDiv).toBeTruthy();
      expect(errorDiv.nativeElement.textContent.trim()).toEqual('Invalid value');
    });

    it('should not append the error class and not render error div when errorText is undefined', () => {
      createComponent({ className: '', errorText: undefined });

      expect(component.className).toEqual('');
      const errorDiv = fixture.debugElement.query(By.css('.invalid-feedback'));
      expect(errorDiv).toBeNull();
    });

    it('should not append the error class and not render error div when errorText is null', () => {
      createComponent({ className: '', errorText: null });

      expect(component.className).toEqual('');
      const errorDiv = fixture.debugElement.query(By.css('.invalid-feedback'));
      expect(errorDiv).toBeNull();
    });
  });

  describe('label rendering', () => {
    it('should render label with text when labelText is provided', () => {
      createComponent({ labelText: 'Field Label' });

      const label = fixture.debugElement.query(By.css('label'));
      expect(label).toBeTruthy();
      expect(label.nativeElement.textContent.trim()).toEqual('Field Label');
    });

    it('should not render label when labelText is undefined', () => {
      createComponent();

      const label = fixture.debugElement.query(By.css('label'));
      expect(label).toBeNull();
    });
  });

  describe('input element bindings', () => {
    it('should bind type to the input element when type is provided', () => {
      createComponent({ type: 'number' });

      const input = fixture.debugElement.query(By.css('input'));
      expect(input.nativeElement.type).toEqual('number');
    });

    it('should use default text type when no type is specified', () => {
      createComponent();

      const input = fixture.debugElement.query(By.css('input'));
      expect(input.nativeElement.type).toEqual('text');
    });

    it('should bind placeholder to the input element when placeholder is provided', () => {
      createComponent({ placeholder: 'Enter value...' });

      const input = fixture.debugElement.query(By.css('input'));
      expect(input.nativeElement.placeholder).toEqual('Enter value...');
    });

    it('should disable the input element when disabled is true', () => {
      createComponent({ disabled: true });

      const input = fixture.debugElement.query(By.css('input'));
      expect(input.nativeElement.disabled).toBe(true);
    });

    it('should render an enabled input element by default', () => {
      createComponent();

      const input = fixture.debugElement.query(By.css('input'));
      expect(input.nativeElement.disabled).toBe(false);
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
