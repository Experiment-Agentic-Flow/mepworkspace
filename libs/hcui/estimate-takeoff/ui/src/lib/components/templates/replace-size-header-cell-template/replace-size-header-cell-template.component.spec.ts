import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReplaceSizeHeaderCellTemplateComponent } from './replace-size-header-cell-template.component';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';

describe('ReplaceSizeHeaderCellTemplateComponent', () => {
  let component: ReplaceSizeHeaderCellTemplateComponent;
  let fixture: ComponentFixture<ReplaceSizeHeaderCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReplaceSizeHeaderCellTemplateComponent],
      providers: [ReplaceSizeHeaderCellTemplateComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplaceSizeHeaderCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('displayStar() should return true if selectedItem has multiple sizes ', () => {
    const fixture = TestBed.createComponent(ReplaceSizeHeaderCellTemplateComponent);
    const component = fixture.componentInstance;
    const cell = { column: { dataField: 'sizeString' } };
    const cellLookupData = <any>{ id: '1', sizes: ['2', '3'] };

    spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);

    const result = component.displayStar(cell);
    expect(BaseCellTemplateComponent.prototype.loadCellLookupData).toHaveBeenCalledWith(cell);
    expect(result).toEqual(true);
  });
});
