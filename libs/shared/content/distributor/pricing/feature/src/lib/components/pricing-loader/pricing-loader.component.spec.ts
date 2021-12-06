import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { PricingLoaderComponent } from './pricing-loader.component';

describe('PricingLoaderComponent', () => {
  let component: PricingLoaderComponent;
  let fixture: ComponentFixture<PricingLoaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PricingLoaderComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PricingLoaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display in error mode while isError set to true', () => {
    fixture = TestBed.createComponent(PricingLoaderComponent);
    component = fixture.componentInstance;
    component.isError = true;
    fixture.detectChanges();
    const loaderContainerDiv = fixture.debugElement.query(By.css('.loader-container')).nativeElement as HTMLDivElement;

    fixture.detectChanges();

    expect(loaderContainerDiv.classList.contains('loading-error')).toBeTruthy();
  });

  it('should display loader heading', () => {
    fixture = TestBed.createComponent(PricingLoaderComponent);
    component = fixture.componentInstance;
    component.loaderHeading = 'Heading';
    fixture.detectChanges();
    const loaderHeadingSpan = fixture.debugElement.query(By.css('.loader-information-heading'))
      .nativeElement as HTMLSpanElement;

    fixture.detectChanges();

    expect(loaderHeadingSpan.innerHTML).toEqual('Heading');
  });

  it('should display loader message', () => {
    fixture = TestBed.createComponent(PricingLoaderComponent);
    component = fixture.componentInstance;
    component.loaderMessage = 'Message';
    fixture.detectChanges();
    const loaderMessageSpan = fixture.debugElement.query(By.css('.loader-information-message'))
      .nativeElement as HTMLSpanElement;

    fixture.detectChanges();

    expect(loaderMessageSpan.innerHTML).toEqual('Message');
  });
});
