import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModusWcAlertComponent } from './alert.component';

describe('ModusWcAlertComponent', () => {
  let component: ModusWcAlertComponent;
  let fixture: ComponentFixture<ModusWcAlertComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcAlertComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcAlertComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should apply default type', () => {
    expect(component.type()).toBe('info');
  });

  it('should apply custom type', () => {
    fixture.componentRef.setInput('type', 'error');
    fixture.detectChanges();
    expect(component.type()).toBe('error');
  });

  it('should display message', () => {
    fixture.componentRef.setInput('message', 'Test message');
    fixture.detectChanges();
    expect(component.message()).toBe('Test message');
  });

  it('should show dismiss button when dismissible', () => {
    fixture.componentRef.setInput('dismissible', true);
    fixture.detectChanges();
    expect(component.dismissible()).toBe(true);
  });

  it('should emit dismissed event on dismiss', () => {
    const spy = jest.fn();
    component.dismissed.subscribe(spy);
    
    fixture.componentRef.setInput('dismissible', true);
    fixture.detectChanges();
    
    component.onDismiss();
    expect(spy).toHaveBeenCalled();
  });

  it('should return correct icon for each type', () => {
    fixture.componentRef.setInput('type', 'error');
    expect(component.getIcon()).toBe('error');
    
    fixture.componentRef.setInput('type', 'warning');
    expect(component.getIcon()).toBe('warning');
    
    fixture.componentRef.setInput('type', 'success');
    expect(component.getIcon()).toBe('check_circle');
    
    fixture.componentRef.setInput('type', 'info');
    expect(component.getIcon()).toBe('info');
  });
});
