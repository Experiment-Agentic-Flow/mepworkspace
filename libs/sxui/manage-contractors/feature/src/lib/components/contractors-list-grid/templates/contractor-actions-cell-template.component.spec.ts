import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { ContractorActionsCellTemplateComponent } from './contractor-actions-cell-template.component';

@Component({
  template: ` <dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column dataField="actions" caption="actions" cellTemplate="actionsTemplate"></dxi-column>
    <mep-contractor-actions-cell-template></mep-contractor-actions-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [
    {
      actions: '',
    },
  ];
}

describe('ContractorActionsTemplateComponent', () => {

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [ContractorActionsCellTemplateComponent, WrapperComponent],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display actions template', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    expect(cellTemplate.attributes.getNamedItem('data-test-row')!.value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field')!.value).toBe('actions');
  }));

  it('should display action icons', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const anchorArray = Array.from(cellTemplate.querySelectorAll('a'));
    expect(anchorArray.length).toEqual(3);
  }));

});
