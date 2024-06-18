import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkBreakdownAndQuantityComponent } from './work-breakdown-and-quantity.component';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('WorkBreakdownAndQuantityComponent', () => {
  let component: WorkBreakdownAndQuantityComponent;
  let fixture: ComponentFixture<WorkBreakdownAndQuantityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        WorkBreakdownAndQuantityComponent,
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

    fixture = TestBed.createComponent(WorkBreakdownAndQuantityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
