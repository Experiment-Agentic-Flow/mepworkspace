import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueTooltipComponent } from './sysque-tooltip.component';
import { DomSanitizer } from '@angular/platform-browser';

describe('SysqueTooltipComponent', () => {
  let component: SysqueTooltipComponent;
  let fixture: ComponentFixture<SysqueTooltipComponent>;
  let sanitizer: DomSanitizer;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueTooltipComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueTooltipComponent);
    component = fixture.componentInstance;
    sanitizer = TestBed.inject(DomSanitizer);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have tooltipItems input property', () => {
    const tooltipItems = [{ header: 'Sizes', value: '10, 20, 30' }];
    component.tooltipItems = tooltipItems;
    expect(component.tooltipItems).toEqual(tooltipItems);
  });

  it('should have fittingName input property', () => {
    const fittingName = 'Fitting 1';
    component.fittingName = fittingName;
    expect(component.fittingName).toEqual(fittingName);
  });

  it('should have target input property', () => {
    const target = 'Target 1';
    component.target = target;
    expect(component.target).toEqual(target);
  });

  it('should have hasColor method that returns true when tooltipItem has header "Service Color" and value is not empty', () => {
    const tooltipItem = { header: 'Service Color', value: '#FF0000' };
    const result = component.hasColor(tooltipItem);
    expect(result).toBe(true);
  });

  it('should have hasColor method that returns false when tooltipItem does not have header "Service Color"', () => {
    const tooltipItem = { header: 'Size', value: '10' };
    const result = component.hasColor(tooltipItem);
    expect(result).toBe(false);
  });

  it('should have hasColor method that returns false when tooltipItem has header "Service Color" but value is empty', () => {
    const tooltipItem = { header: 'Service Color', value: '' };
    const result = component.hasColor(tooltipItem);
    expect(result).toBe(false);
  });

  it('should have getHtmlContent method that returns sanitized HTML content for size-related headers with non-empty value', () => {
    const tooltipItem = { header: 'Sizes', value: '10,20,30' };
    const expectedHtmlContent = '<span>10</span>,\t<span>20</span>,\t<span>30</span>';
    const SafeHtmlContent = sanitizer.bypassSecurityTrustHtml(expectedHtmlContent);
    const result = component.getHtmlContent(tooltipItem);
    expect(result).toEqual(SafeHtmlContent);
  });

   it('should have getHtmlContent method that returns sanitized HTML content for size-related headers with asterisk (*) at the end', () => {
     const tooltipItem = { header: 'Sizes', value: '10*,20*,30*' };
     const expectedHtmlContent = '<span style="color: darkgray">10*</span>,\t<span style="color: darkgray">20*</span>,\t<span style="color: darkgray">30*</span>';
     const SafeHtmlContent = sanitizer.bypassSecurityTrustHtml(expectedHtmlContent);
     const result = component.getHtmlContent(tooltipItem);
     expect(result).toEqual(SafeHtmlContent);
   });  

  it('should have getHtmlContent method that returns tooltipItem value for headers other than size-related headers and "Service Color"', () => {
    const tooltipItem = { header: 'Description', value: 'Lorem ipsum dolor sit amet' };
    const expectedHtmlContent = '<span>Lorem ipsum dolor sit amet</span>';
    const SafeHtmlContent = sanitizer.bypassSecurityTrustHtml(expectedHtmlContent);
    const result = component.getHtmlContent(tooltipItem);
    expect(result).toEqual(SafeHtmlContent);
  });

  ;it('should generate HTML content with background color for tooltipItem value', () => {
    const tooltipItem = { header: 'Service Color', value: '#FF0000' };
    const expectedHtmlContent = '<div style="background-color:#FF0000; height: 15px; width: 15px;"></div>';
    const SafeHtmlContent = sanitizer.bypassSecurityTrustHtml(expectedHtmlContent);
    const result = component.getHtmlContent(tooltipItem);
    expect(result).toEqual(SafeHtmlContent);
  });

  it('should have getValue method that returns empty string for "Service Color" header with non-empty value', () => {
    const tooltipItem = { header: 'Service Color', value: '#FF0000' };
    const result = component.getValue(tooltipItem);
    expect(result).toEqual('');
  });

  it('should have getValue method that returns tooltipItem value for headers other than "Service Color"', () => {
    const tooltipItem = { header: 'Size', value: '10' };
    const result = component.getValue(tooltipItem);
    expect(result).toEqual(tooltipItem.value);
  });

  it('should have hasValue method that returns sanitized HTML content for tooltipItem with empty value', () => {
    const tooltipItem = { header: 'Size', value: '' };
    const expectedHtmlContent = '';
    const SafeHtmlContent = sanitizer.bypassSecurityTrustHtml(expectedHtmlContent);
    const result = component.hasValue(tooltipItem);
    expect(result).toEqual(SafeHtmlContent);
  });
  
  it('should have hasValue method that returns sanitized HTML content for tooltipItem with null value', () => {
    const tooltipItem = { header: 'Size', value: null };
    const expectedHtmlContent = '';
    const SafeHtmlContent = sanitizer.bypassSecurityTrustHtml(expectedHtmlContent);
    const result = component.hasValue(tooltipItem);
    expect(result).toEqual(SafeHtmlContent);
  });
  
  it('should have hasValue method that returns sanitized HTML content for tooltipItem with undefined value', () => {
    const tooltipItem = { header: 'Size', value: undefined };
    const expectedHtmlContent = '';
    const SafeHtmlContent = sanitizer.bypassSecurityTrustHtml(expectedHtmlContent);
    const result = component.hasValue(tooltipItem);
    expect(result).toEqual(SafeHtmlContent);
  });
  
  it('should have hasValue method that returns undefined for tooltipItem with non-empty value', () => {
    const tooltipItem = { header: 'Size', value: '10' };
    const result = component.hasValue(tooltipItem);
    expect(result).toBeUndefined();
  });
})