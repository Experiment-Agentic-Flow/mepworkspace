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
          },
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ColumnOptionsRowComponent);
    component = fixture.componentInstance;
    component.column = 'property,pset';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('on Row Button Click, should emit the column name', () => {
    let itemClickSpy = spyOn(component.onItemButtonClick, 'emit');
    component.onRowButtonClick('itemType');

    expect(itemClickSpy).toHaveBeenCalledWith('itemType');
  });
});
