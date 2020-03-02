import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from "@angular/material/icon";
import { SpreadsheetComponent } from './spreadsheet.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { WjInputModule } from "wijmo/wijmo.angular2.input";
import { EstimateItem } from './estimate.component';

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
    expect(component.flexGrid).toBeDefined();
  });

  it('can handle estimate', () => {
    const items: EstimateItem[] = [
      { ItemDescription: "Item 1", TakeoffQuantity: 1, Unit: "sqft"} as EstimateItem,
      { ItemDescription: "Item 2", TakeoffQuantity: 2, Unit: "sqft"} as EstimateItem
    ];
    component.data = items;
    fixture.detectChanges();

    expect(component.flexGrid.rows).toBeDefined();
    expect(component.flexGrid.rows.length).toBe(items.length);
    expect(component.flexGrid.columnFooters.rows.length).toBe(1);
  });

  it('can resolve binding', () => {
    expect(component.bindingResolver(undefined, "ItemDescription")).toBeUndefined();

    const item = { ItemDescription: "Item 1", TakeoffQuantity: 1, Unit: "sqft"} as EstimateItem;
    expect(component.bindingResolver(item, "ItemDescription")).toBe(item.ItemDescription);
  });
});