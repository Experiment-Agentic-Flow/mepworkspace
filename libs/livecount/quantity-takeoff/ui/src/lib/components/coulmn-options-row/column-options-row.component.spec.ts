import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ColumnOptionsRowComponent } from './column-options-row.component';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('ColumnOptionsRowComponent', () => {
  let component: ColumnOptionsRowComponent;
  let fixture: ComponentFixture<ColumnOptionsRowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ColumnOptionsRowComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ColumnOptionsRowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
