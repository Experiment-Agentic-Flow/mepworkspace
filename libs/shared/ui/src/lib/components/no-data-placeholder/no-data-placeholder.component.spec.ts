import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { NoDataPlaceholderComponent } from './no-data-placeholder.component';

describe('NoDataPlaceholderComponent', () => {
  let component: NoDataPlaceholderComponent;
  let fixture: ComponentFixture<NoDataPlaceholderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NoDataPlaceholderComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NoDataPlaceholderComponent);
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

    const titleElement = fixture.debugElement.query(By.css('.title')).nativeElement;
    expect(titleElement.textContent).toContain(title);
  });

  it('should set the message correctly', () => {
    const message = 'No data message';

    component.message = message;
    fixture.detectChanges();

    const messageElement = fixture.debugElement.query(By.css('.no-data-text-message')).nativeElement;
    expect(messageElement.textContent).toContain(message);
  });

  it('should set the image correctly', () => {
    component.image = 'icon.svg';
    fixture.detectChanges();

    const noDataImage = fixture.debugElement.query(By.css('.no-data-img')).nativeElement as HTMLImageElement;

    expect(noDataImage).not.toBeNull();
    expect(noDataImage.src).toContain('icon.svg');
  });
});
