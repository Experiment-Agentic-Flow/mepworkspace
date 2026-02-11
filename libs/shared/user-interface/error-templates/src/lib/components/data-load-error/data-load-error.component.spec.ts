import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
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
      providers: [{ provide: TRANSLOCO_SCOPE, useValue: 'errorTemplates' },
        provideZoneChangeDetection()
      ],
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
});
