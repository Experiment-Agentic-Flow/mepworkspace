import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SpreadsheetComponent } from './spreadsheet.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('EstimateComponent', () => {
  let component: SpreadsheetComponent;
  let fixture: ComponentFixture<SpreadsheetComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoModule,
        TranslocoLocaleModule.init()
      ],
      declarations: [SpreadsheetComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SpreadsheetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});