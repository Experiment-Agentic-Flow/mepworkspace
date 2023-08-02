import { TestBed } from '@angular/core/testing';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { customItemTypeGroupingTemplateComponent } from './custom-item-type-group-template.component';
import { using } from 'jasmine-test-cases';

describe('customItemTypeGroupingTemplateComponent', () => {
  const translocoServiceStub = <any>{
    translate() {},
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [customItemTypeGroupingTemplateComponent],
      providers: [
        {
          provide: TranslocoService,
          useFactory: () => translocoServiceStub,
        },
      ],
    }).compileComponents();
  });

  describe('getItemTypeName', () => {
    it('getItemTypeName() should return translated name of the Item Type', () => {
      const fixture = TestBed.createComponent(customItemTypeGroupingTemplateComponent);
      const component = fixture.componentInstance;
      const rowData = { column: { dataField: 'itemType' }, data: { key: '1' }, value: 0 };
      const cellLookupData = [{ id: 'manual', name: 'Manual' }];

      const translocoServiceStub = TestBed.inject(TranslocoService);
      spyOn(translocoServiceStub, 'translate').and.returnValue('Manual');

      spyOn(BaseCellTemplateComponent.prototype, 'loadCellLookupData').and.returnValue(cellLookupData);

      const result = component.getItemTypeName(rowData);
      expect(BaseCellTemplateComponent.prototype.loadCellLookupData).toHaveBeenCalled();
      expect(result).toEqual(cellLookupData[0].name);
    });
  });
});
