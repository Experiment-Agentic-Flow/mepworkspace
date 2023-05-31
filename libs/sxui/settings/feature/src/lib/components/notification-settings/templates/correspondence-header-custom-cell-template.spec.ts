import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxTemplateModule } from 'devextreme-angular';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { CorrespondenceHeaderCustomCellTemplateComponent } from './correspondence-header-custom-cell-template';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column [dataField]="dataField" [caption]="caption" headerCellTemplate="headerCustomCellTemplate"></dxi-column>
    <mep-correspondence-header-custom-cell-template></mep-correspondence-header-custom-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [
    {
      type: '',
      frequency: '',
      contacts: ''
    },
  ];

  dataField = '';
  caption = '';
}

describe('HeaderCustomTemplateComponent', () => {
  const columnMockData = [
    {
      dataField: 'frequency',
      caption: 'Frequency',
      expectField: 'frequencyHeader',
    },
    {
      dataField: 'contacts',
      caption: 'Contacts',
      expectField: 'contactsHeader',
    }
  ];

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [CorrespondenceHeaderCustomCellTemplateComponent, WrapperComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  columnMockData.forEach((testData) => {
    it(`should display text and data-test-field value for ${testData.caption}`, fakeAsync(() => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      component.dataField = testData.dataField;
      component.caption = testData.caption;
      fixture.detectChanges();

      tick(100);

      const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

      expect(cellTemplate.innerText).toEqual(testData.caption);
      expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual(testData.expectField);
    }));
  });
});
