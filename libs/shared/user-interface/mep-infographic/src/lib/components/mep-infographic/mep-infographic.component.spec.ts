import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { MepInfographicComponent } from './mep-infographic.component';

describe('MepInfographicComponent', () => {
  let component: MepInfographicComponent;
  let fixture: ComponentFixture<MepInfographicComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AngularSvgIconModule.forRoot(), HttpClientTestingModule],
      declarations: [MepInfographicComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MepInfographicComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the title correctly', () => {
    const title = 'No data title';

    component.title = title;
    fixture.detectChanges();

    const titleElement = fixture.debugElement.query(By.css('.infographic-title')).nativeElement;
    expect(titleElement.textContent).toContain(title);
  });

  it('should set the message correctly', () => {
    const message = 'No data message';

    component.message = message;
    fixture.detectChanges();

    const messageElement = fixture.debugElement.query(By.css('.infographic-message')).nativeElement;
    expect(messageElement.textContent).toContain(message);
  });

  it('should render button when buttonText and buttonAction are provided', () => {
    const buttonText = 'Click Me';
    const mockAction = jest.fn();

    component.buttonText = buttonText;
    component.buttonAction = mockAction;
    fixture.detectChanges();

    const buttonElement = fixture.debugElement.query(By.css('.infographic-actions button'));
    expect(buttonElement).toBeTruthy();
    expect(buttonElement.nativeElement.textContent.trim()).toBe(buttonText);
  });

  it('should not render button when buttonText is missing', () => {
    const mockAction = jest.fn();

    component.buttonAction = mockAction;
    fixture.detectChanges();

    const buttonElement = fixture.debugElement.query(By.css('.infographic-actions button'));
    expect(buttonElement).toBeNull();
  });

  it('should not render button when buttonAction is missing', () => {
    component.buttonText = 'Click Me';
    fixture.detectChanges();

    const buttonElement = fixture.debugElement.query(By.css('.infographic-actions button'));
    expect(buttonElement).toBeNull();
  });

  it('should call buttonAction when button is clicked', () => {
    const buttonText = 'Click Me';
    const mockAction = jest.fn();

    component.buttonText = buttonText;
    component.buttonAction = mockAction;
    fixture.detectChanges();

    const buttonElement = fixture.debugElement.query(By.css('.infographic-actions button'));
    buttonElement.nativeElement.click();

    expect(mockAction).toHaveBeenCalledTimes(1);
  });

  it('should apply correct button classes', () => {
    const buttonText = 'Click Me';
    const mockAction = jest.fn();

    component.buttonText = buttonText;
    component.buttonAction = mockAction;
    fixture.detectChanges();

    const buttonElement = fixture.debugElement.query(By.css('.infographic-actions button'));
    expect(buttonElement.nativeElement.classList.contains('theme-button-primary-outline-small')).toBe(true);
    expect(buttonElement.nativeElement.classList.contains('btn-action-primary-dwg')).toBe(true);
  });
});
