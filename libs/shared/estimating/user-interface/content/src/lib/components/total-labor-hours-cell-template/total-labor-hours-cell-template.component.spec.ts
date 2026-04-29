import { TotalLaborHoursCellTemplateComponent } from './total-labor-hours-cell-template.component';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxDataGridModule, DxTemplateHost, DxTemplateModule } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

class MockDxTemplateHost {
  setTemplate(e): void {}
}

describe('TotalLaborHoursCellTemplateComponent', () => {
  let component: TotalLaborHoursCellTemplateComponent;
  let fixture: ComponentFixture<TotalLaborHoursCellTemplateComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        DxDataGridModule,
        DxTemplateModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
          preloadLangs: true,
        }),
        TranslocoLocaleModule,
        TotalLaborHoursCellTemplateComponent,
      ],
      providers: [
        provideTranslocoLocale(),
        provideZoneChangeDetection(),
        { provide: DxTemplateHost, useClass: MockDxTemplateHost },
      ],
      declarations: [],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TotalLaborHoursCellTemplateComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
