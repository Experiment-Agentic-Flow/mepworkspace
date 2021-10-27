import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { MepInfographicComponent } from './mep-infographic.component';

describe('MepInfographicComponent', () => {
  let component: MepInfographicComponent;
  let fixture: ComponentFixture<MepInfographicComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MepInfographicComponent],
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

  it('should set the image correctly', () => {
    component.imageSrc = 'icon.svg';
    fixture.detectChanges();

    const noDataImage = fixture.debugElement.query(By.css('.infographic-img img')).nativeElement as HTMLImageElement;

    expect(noDataImage).not.toBeNull();
    expect(noDataImage.src).toContain('icon.svg');
  });
});
