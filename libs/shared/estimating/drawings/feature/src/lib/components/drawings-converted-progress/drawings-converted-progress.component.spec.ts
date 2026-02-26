import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { DrawingsConvertedProgressComponent } from './drawings-converted-progress.component';

describe('DrawingsConvertedProgressComponent', () => {
  let component: DrawingsConvertedProgressComponent;
  let fixture: ComponentFixture<DrawingsConvertedProgressComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DrawingsConvertedProgressComponent, MockComponent(DxPopupComponent)],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingsConvertedProgressComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('Set drawingsToUpload', () => {
    it('should set the progress on the progress indicator based on a percentage of the amount of drawings completed', () => {
      createComponent();
      fixture.componentRef.setInput('drawingsToUpload', 10);

      expect(component.currentProgressStyle()).toBe('conic-gradient(#0063A3 0deg, #ededed 0deg)');
    });
  });

  describe('Set drawingsUploaded', () => {
    it('should set the progress on the progress indicator based on a percentage of the amount of drawings completed', () => {
      createComponent();
      fixture.componentRef.setInput('drawingsToUpload', 10);
      fixture.componentRef.setInput('drawingsUploaded', 5);

      expect(component.currentProgressStyle()).toBe('conic-gradient(#0063A3 180deg, #ededed 0deg)');
    });
  });
});
