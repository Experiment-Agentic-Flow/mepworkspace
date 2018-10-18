import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffTicksheetComponent } from './takeoff-ticksheet.component';
import { TicksheetTotalsComponent } from '../ticksheet-totals/ticksheet-totals.component';
import { DxDataGridModule, DxSelectBoxModule, DxTextBoxModule } from 'node_modules/devextreme-angular';
import { TakeoffConfigService } from '@hcworkspace/takeoff';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';

describe('TakeoffTicksheetComponent', () => {
  let component: TakeoffTicksheetComponent;
  let fixture: ComponentFixture<TakeoffTicksheetComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, DxDataGridModule, DxSelectBoxModule, DxTextBoxModule],
      declarations: [ TakeoffTicksheetComponent,TicksheetTotalsComponent ],
      providers: [{provide: TakeoffConfigService, useValue: {}}]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffTicksheetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
