import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { DataLoadErrorComponent } from './data-load-error.component';

describe('DataLoadErrorComponentComponent', () => {
  let component: DataLoadErrorComponent;
  let fixture: ComponentFixture<DataLoadErrorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DataLoadErrorComponent,
      ],
      providers: [{ provide: TRANSLOCO_SCOPE, useValue: 'errorTemplates' }],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(DataLoadErrorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();

    expect(component).toBeTruthy();
  });

  it('should display a warning message in the case of not loading grid data successfully', () => {
    const translocoService = TestBed.inject(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((arg) => {
      switch (arg) {
        case 'errorTemplates.unableLoadData':
          return '<b>Unable to Load Data</b>';
        case 'errorTemplates.canNotConnectServer':
          return "We can't seem to connect to the server. Please try again.";
      }
    }); // doesn't work

    createComponent();

    const headerContent = fixture.debugElement.query(By.css('.unableloaddata-content h1')).nativeElement;
    expect(headerContent.textContent).toEqual('Unable to Load Data');

    const paragraphContent = fixture.debugElement.query(By.css('.unableloaddata-content p')).nativeElement;
    expect(paragraphContent.textContent).toEqual("We can't seem to connect to the server. Please try again.");
  });
});
