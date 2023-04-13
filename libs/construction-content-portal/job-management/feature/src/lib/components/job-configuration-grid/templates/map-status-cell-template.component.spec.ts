import { Component } from "@angular/core";
import { fakeAsync, TestBed, tick, waitForAsync } from "@angular/core/testing";
import { DevExtremeModule, DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { MapStatusCellTemplateComponent } from "./map-status-cell-template.component";

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
  <dxi-column dataField="mapStatus" caption="Map Status" cellTemplate="mapStatusTemplate"></dxi-column>
  <mep-map-status-cell-template></mep-map-status-cell-template>
</dx-data-grid>`,
})

class WrapperComponent {
  dataSource = [
    {
      mapStatus: "",
    },
  ];
}

describe('MappedToCellTemplateComponent', () => {

  beforeEach(waitForAsync(() => {

    TestBed.configureTestingModule({
      imports: [ 
        DxDataGridModule,
        DxTemplateModule,
        DevExtremeModule
      ],
      declarations: [MapStatusCellTemplateComponent, WrapperComponent],
      providers: [ ]
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display mapped to value', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row')!.value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field')!.value).toBe('mapStatus');
  }));

});