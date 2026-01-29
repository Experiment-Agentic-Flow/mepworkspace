import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddButtonComponent } from './add-button.component';

describe('AddButtonComponent', () => {
  let component: AddButtonComponent;
  let fixture: ComponentFixture<AddButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddButtonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AddButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit buttonClick event when clicked and not disabled', () => {
    jest.spyOn(component.buttonClick, 'emit');
    component.disabled = false;

    component.onClick();

    expect(component.buttonClick.emit).toHaveBeenCalled();
  });

  it('should not emit buttonClick event when disabled', () => {
    jest.spyOn(component.buttonClick, 'emit');
    component.disabled = true;

    component.onClick();

    expect(component.buttonClick.emit).not.toHaveBeenCalled();
  });

  it('should render button with correct text', () => {
    component.buttonText = 'Test Button';
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button');
    expect(button.textContent.trim()).toBe('Test Button');
  });

  it('should apply correct CSS classes', () => {
    const button = fixture.nativeElement.querySelector('button');
    expect(button.classList.contains('btn')).toBe(true);
    expect(button.classList.contains('btn-primary')).toBe(true);
    expect(button.classList.contains('action-button')).toBe(true);
  });
});
