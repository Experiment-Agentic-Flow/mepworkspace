import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypicalsWorkBreakdownQuantityComponent } from './work-breakdown-quantity.component';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('TypicalsWorkBreakdownQuantityComponent', () => {
  let component: TypicalsWorkBreakdownQuantityComponent;
  let fixture: ComponentFixture<TypicalsWorkBreakdownQuantityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TypicalsWorkBreakdownQuantityComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(TypicalsWorkBreakdownQuantityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
