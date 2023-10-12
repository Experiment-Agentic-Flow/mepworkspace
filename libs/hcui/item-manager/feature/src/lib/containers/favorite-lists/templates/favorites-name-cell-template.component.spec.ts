import { Component, Directive, Input } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';

import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { FavoritesNameCellTemplateComponent } from './favorites-name-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column dataField="name" caption="Name" cellTemplate="favoritesNameCellTemplate"></dxi-column>
    <mep-favorites-name-cell-template></mep-favorites-name-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [
    {
      name: 'Favorite 1',
      isSeedData: false,
    },
    {
      name: 'Favorite 1',
      isSeedData: true,
    },
  ];
}

describe('SummaryNotficationCellTemplate', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [WrapperComponent, FavoritesNameCellTemplateComponent],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  [false, true].forEach((isSeedData, index) => {
    it('should have data test tags for cell', fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      fixture.detectChanges();
      tick(100);

      const cellTemplates = (fixture.debugElement.nativeElement as HTMLElement).querySelectorAll(
        '.dx-template-wrapper'
      );
      const cellTemplate = cellTemplates.item(index);

      expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual(`${index}`);
      expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('name');
      expect(cellTemplate.attributes.getNamedItem('data-seeded').value).toEqual(`${isSeedData}`);
    }));
  });
});
