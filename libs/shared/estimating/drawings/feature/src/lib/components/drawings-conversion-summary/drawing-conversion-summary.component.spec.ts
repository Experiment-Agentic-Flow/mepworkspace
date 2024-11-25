import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DrawingConversionSummaryComponent  } from './drawing-conversion-summary.component';
import { MockModule } from 'ng-mocks';
import { DxPopupModule } from 'devextreme-angular';
import { By } from '@angular/platform-browser';

describe('DrawingsConvertedProgressComponent', () => {
  let component: DrawingConversionSummaryComponent ;
  let fixture: ComponentFixture<DrawingConversionSummaryComponent >;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DrawingConversionSummaryComponent ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingConversionSummaryComponent );
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('Set drawingsConvertedSuccessfully ', () => {
    it('should set the to the count of drawings converted successfully', () => {
      createComponent();
      fixture.componentRef.setInput('drawingConversionResults', [
        { completedSuccessfully: true },
        { completedSuccessfully: false },
        { completedSuccessfully: true },
      ] );     

      expect(component.drawingsConvertedSuccessfully()).toEqual(2);
    });
  });

  describe('Set drawingConversionsFailed', () => {
    it('should set the to the count of drawings converted successfully', () => {
      createComponent();
      fixture.componentRef.setInput('drawingConversionResults', [
        { completedSuccessfully: true },
        { completedSuccessfully: false },
        { completedSuccessfully: true },
      ]);     

      expect(component.drawingConversionsFailed()).toEqual(1);
    });
  });

  describe('conversions failed ', () => {
    it('should show the conversion failed message when there are failed conversions', () => {
      createComponent();
      fixture.componentRef.setInput('drawingConversionResults', [
        { completedSuccessfully: true },
        { completedSuccessfully: false },
        { completedSuccessfully: true },
      ]);
      
      fixture.detectChanges();

      const conversionFailedMessage = fixture.debugElement.query(By.css('#conversion-failed-message'));
      const successMessage = fixture.debugElement.query(By.css('#success-check-box'));

      expect(successMessage).toBeNull();
      expect(conversionFailedMessage).toBeTruthy();
    });
  });

  describe('conversions all successfully ', () => {
    it('should show the conversion success message when there are no failed conversions', () => {
      createComponent();
      fixture.componentRef.setInput('drawingConversionResults', [
        { completedSuccessfully: true },
        { completedSuccessfully: true },
        { completedSuccessfully: true },
      ]);

      fixture.detectChanges();

      const conversionFailedMessage = fixture.debugElement.query(By.css('#conversion-failed-message'));
      const successMessage = fixture.debugElement.query(By.css('#success-check-box'));
      
      expect(successMessage).toBeTruthy();
      expect(conversionFailedMessage).toBeNull();
    });
  });

});
