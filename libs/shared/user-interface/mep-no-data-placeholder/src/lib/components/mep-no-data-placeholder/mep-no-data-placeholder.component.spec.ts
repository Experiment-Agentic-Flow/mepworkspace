import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MepNoDataPlaceholderComponent } from './mep-no-data-placeholder.component';
import { By, DomSanitizer } from '@angular/platform-browser';
import { MockService } from 'ng-mocks';
import { SecurityContext, provideZoneChangeDetection } from '@angular/core';

describe('MepNoDataPlaceHolderComponent', () => {
  let component: MepNoDataPlaceholderComponent;
  let fixture: ComponentFixture<MepNoDataPlaceholderComponent>;
  let domSanitizer: any;

  beforeEach(() => {
    domSanitizer = jest.fn(() => ({
      sanitize: jest.fn(),
      bypassSecurityTrustHtml: jest.fn()
    }));
    domSanitizer.sanitize = jest.fn();
    domSanitizer.bypassSecurityTrustHtml = jest.fn();
    
    TestBed.configureTestingModule({
      imports: [MepNoDataPlaceholderComponent],
      providers: [
        { provide: DomSanitizer, useValue: domSanitizer },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  function createComponent(
    inputs: { title?: string; message?: string; } = {}
  ) {
    fixture = TestBed.createComponent(MepNoDataPlaceholderComponent);
    component = fixture.componentInstance;

    Object.keys(inputs).forEach((key) => {
      fixture.componentRef.setInput(key, inputs[key]);
    });
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should set the title correctly', () => {
    const title = 'No data title';
    createComponent({title: title})
    fixture.detectChanges();

    const titleElement = fixture.debugElement.query(By.css('h2')).nativeElement;
    expect(titleElement.textContent).toContain(title);
  });

  it('should set the message correctly and sanitize content to stop XSS attacks', () => {
    const message = '<script>alert("XSS")</script>No data message';
    const safeMessage = 'No data message';
    
    jest.spyOn(domSanitizer, 'sanitize').mockReturnValue(safeMessage);
    
    createComponent({message: message})
    fixture.detectChanges();

    const messageElement = fixture.debugElement.query(By.css('#noDataMessage')).nativeElement;
    
    expect(domSanitizer.sanitize).toHaveBeenCalledWith(SecurityContext.HTML, message);
    expect(messageElement.textContent).toContain(safeMessage);
  });

  it('should return empty string when sanitize returns null', () => {
    const message = '<script>alert("XSS")</script>';
    
    jest.spyOn(domSanitizer, 'sanitize').mockReturnValue(null);
    
    createComponent({message: message})
    fixture.detectChanges();

    const messageElement = fixture.debugElement.query(By.css('#noDataMessage')).nativeElement;
    
    expect(domSanitizer.sanitize).toHaveBeenCalledWith(SecurityContext.HTML, message);
    expect(messageElement.textContent).toBe('');
  });

  it('should directly call sanitizeContent method correctly', () => {
    const message = '<script>alert("XSS")</script>Test content';
    const safeMessage = 'Test content';
    
    jest.spyOn(domSanitizer, 'sanitize').mockReturnValue(safeMessage);
    
    createComponent();
    const result = component.sanitizeContent(message);
    
    expect(domSanitizer.sanitize).toHaveBeenCalledWith(SecurityContext.HTML, message);
    expect(result).toBe(safeMessage);
  });
});


