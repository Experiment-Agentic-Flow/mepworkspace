import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BulkEditGridComponent } from './bulkedit-grid.component';
import { BulkEditGridOptions } from '@hcworkspace/electricaldomain/bulkedit/data-access';

describe('BulkEditGridComponent', () => {
  let component: BulkEditGridComponent;
  let fixture: ComponentFixture<BulkEditGridComponent>;

  const gridOptions: BulkEditGridOptions = {
    keyExpr: 'id',
    columns: [],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BulkEditGridComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BulkEditGridComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('dataSource', []);
    fixture.componentRef.setInput('gridOptions', gridOptions);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
