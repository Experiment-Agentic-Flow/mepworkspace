import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ButtonComponent } from './button.component';

describe('ButtonComponent', () => {
  let component: ButtonComponent;
  let fixture: ComponentFixture<ButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ButtonComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should emit click event with updated active state when clicked', () => {
    jest.spyOn(component.click, 'emit');

    component.active = false;
    component.onClick();

    expect(component.click.emit).toHaveBeenCalledWith(true);
  });

  it('should not emit click event when disabled', () => {
    jest.spyOn(component.click, 'emit');

    component.disabled = true;
    component.onClick();

    expect(component.click.emit).not.toHaveBeenCalled();
  });

  it('should toggle active state when isToggleBtn is true', () => {
    component.active = false;
    component.isToggleBtn = true;

    component.changeActive();
    expect(component.active).toBe(true);

    component.changeActive();
    expect(component.active).toBe(false);
  });

  it('should update iconClass properties when toggling', () => {
    component.isToggleBtn = true;
    component.iconClass = { iconA: false, iconB: true };

    component.changeActive();

    expect(component.iconClass).toEqual({ iconA: true, iconB: false });
  });

  it('should not change active state when isToggleBtn is false', () => {
    component.isToggleBtn = false;
    component.active = false;

    component.changeActive();

    expect(component.active).toBe(false);
  });

  it('should call changeActive on click when not disabled', () => {
    jest.spyOn(component, 'changeActive');

    component.disabled = false;
    component.onClick();

    expect(component.changeActive).toHaveBeenCalled();
  });
});
