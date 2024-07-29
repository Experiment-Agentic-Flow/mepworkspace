import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypicalItemsComponent } from './typical-items.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TypicalItemsGridComponent } from '../typical-items-grid/typical-items-grid.component';
import { MockComponent } from 'ng-mocks';

describe('TypicalItemsComponent', () => {
  let component: TypicalItemsComponent;
  let fixture: ComponentFixture<TypicalItemsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TypicalItemsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [MockComponent(TypicalItemsGridComponent)],
      providers: []
    })
    .compileComponents();

    fixture = TestBed.createComponent(TypicalItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
