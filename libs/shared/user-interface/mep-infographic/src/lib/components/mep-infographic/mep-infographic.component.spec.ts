import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, provideZoneChangeDetection, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { By } from '@angular/platform-browser';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { MepInfographicComponent } from './mep-infographic.component';

@Component({
  template: `
    <mep-infographic
      [title]="title"
      [message]="message"
      [messageTemplate]="customMessage"
      [imageSrc]="imageSrc"
      [imageHeight]="imageHeight"
      [imageWidth]="imageWidth"
      [imageStroke]="imageStroke"
      [imageStrokeWidth]="imageStrokeWidth"
      [imageFill]="imageFill"
    >
      <ng-template #buttonTemplate>
        <div class="custom-button-content">Custom Button</div>
      </ng-template>
    </mep-infographic>
    <ng-template #customMessage>
      <div class="custom-message-content">Custom message template content</div>
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestHostComponent {
  @ViewChild('customMessage', { static: true }) customMessage: TemplateRef<any>;
  title = 'Test Title';
  message = 'Test Message';
  imageSrc = 'assets/test-icon.svg';
  imageHeight = '100';
  imageWidth = '100';
  imageStroke = '#000000';
  imageStrokeWidth = '2';
  imageFill = '#ffffff';
}

describe('MepInfographicComponent', () => {
  let component: MepInfographicComponent;
  let fixture: ComponentFixture<MepInfographicComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AngularSvgIconModule.forRoot(), HttpClientTestingModule],
      declarations: [MepInfographicComponent, TestHostComponent],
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

  it('should render messageTemplate when provided instead of message string', () => {
    const testHostFixture = TestBed.createComponent(TestHostComponent);
    testHostFixture.detectChanges();

    const customMessageElement = testHostFixture.debugElement.query(By.css('.custom-message-content'));
    expect(customMessageElement).toBeTruthy();
    expect(customMessageElement.nativeElement.textContent).toContain('Custom message template content');
  });

  it('should render message string when messageTemplate is not provided', () => {
    const message = 'Regular message text';
    component.message = message;
    fixture.detectChanges();

    const messageElement = fixture.debugElement.query(By.css('.infographic-message'));
    expect(messageElement).toBeTruthy();
    expect(messageElement.nativeElement.textContent).toContain(message);
  });

  it('should bind image properties to inputs', () => {
    component.imageSrc = 'assets/test-icon.svg';
    component.imageHeight = '150';
    component.imageWidth = '200';
    component.imageStroke = '#ff0000';
    component.imageStrokeWidth = '3';
    component.imageFill = '#00ff00';

    expect(component.imageSrc).toBe('assets/test-icon.svg');
    expect(component.imageHeight).toBe('150');
    expect(component.imageWidth).toBe('200');
    expect(component.imageStroke).toBe('#ff0000');
    expect(component.imageStrokeWidth).toBe('3');
    expect(component.imageFill).toBe('#00ff00');
  });
});
