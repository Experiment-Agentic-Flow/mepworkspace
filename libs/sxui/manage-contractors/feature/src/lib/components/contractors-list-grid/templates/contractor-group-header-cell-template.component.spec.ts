import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxTemplateModule } from 'devextreme-angular';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ContractorGroupHeaderCustomCellTemplateComponent } from './contractor-group-header-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column [caption]="caption" [name]="name" headerCellTemplate="customGroupHeaderCellTemplate"></dxi-column>
    <mep-contractor-group-header-custom-cell-template></mep-contractor-group-header-custom-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [
    {
      supplier: '',
      contractor: '',
      relationship: '',
    },
  ];
  caption = '';
  name = '';
}

describe('GroupHeaderCustomTemplateComponent', () => {
  const columnMockData = [
    {
      caption: 'Supplier',
      name: 'groupHeaderSupplier',
      expectField: 'groupHeaderSupplier',
    },
    {
      caption: 'Contractor',
      name: 'groupHeaderContractor',
      expectField: 'groupHeaderContractor',
    },
    {
      caption: 'Relationship',
      name: 'groupHeaderRelationship',
      expectField: 'groupHeaderRelationship',
    },
  ];

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [ContractorGroupHeaderCustomCellTemplateComponent, WrapperComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  columnMockData.forEach((testData) => {
    it(`should display data-test-field value for ${testData.name}`, fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.caption = testData.caption;
      component.name = testData.name;
      fixture.detectChanges();

      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual(testData.expectField);
    }));
  });
});
