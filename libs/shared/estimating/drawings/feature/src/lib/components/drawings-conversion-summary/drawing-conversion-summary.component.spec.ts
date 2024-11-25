import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DrawingConversionSummaryComponent  } from './drawing-conversion-summary.component';
import { MockModule } from 'ng-mocks';
import { DxPopupModule } from 'devextreme-angular';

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
        MockModule(DxPopupModule),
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

  // describe('Set drawingsToUpload', () => {
  //   it('should set the progress on the progress indicator based on a percentage of the amount of drawings completed', () => {
  //     createComponent();
  //     fixture.componentRef.setInput('drawingsToUpload', 10 );     

  //     expect(component.currentProgressStyle()).toBe('conic-gradient(#0063A3 0deg, #ededed 0deg)');
  //   });
  // });

  // describe('Set drawingsUploaded', () => {
  //   it('should set the progress on the progress indicator based on a percentage of the amount of drawings completed', () => {
  //     createComponent();
  //     fixture.componentRef.setInput('drawingsToUpload', 10 );     
  //     fixture.componentRef.setInput('drawingsUploaded', 5 );   

  //     expect(component.currentProgressStyle()).toBe('conic-gradient(#0063A3 180deg, #ededed 0deg)');
  //   });
  // });
});
