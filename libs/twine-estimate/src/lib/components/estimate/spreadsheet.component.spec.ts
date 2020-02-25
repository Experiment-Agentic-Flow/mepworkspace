import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from "@angular/material/icon";
import { SpreadsheetComponent } from './spreadsheet.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { WjInputModule } from "wijmo/wijmo.angular2.input";

describe('EstimateComponent', () => {
  let component: SpreadsheetComponent;
  let fixture: ComponentFixture<SpreadsheetComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        MatIconModule,
        TranslocoModule,
        TranslocoLocaleModule.init(),
        WjGridModule,
        WjInputModule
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