import { Component, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from "@angular/core/testing";
import { DxTemplateHost, DxTemplateModule } from "devextreme-angular";
import { DxDataGridModule } from "devextreme-angular/ui/data-grid";
import { ComponentNameCellTemplateComponent } from "./component-name-cell-template.component";
import { MockComponent } from "ng-mocks";
import { ComparisonItemComponent } from "../../comparison-item-component/comparison-item-component";

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column dataField="componentName" caption="Component Name" cellTemplate="componentNameCellTemplate"></dxi-data-grid-column>
    <mep-component-name-cell-template></mep-component-name-cell-template>
  </dx-data-grid>`,
  standalone: false
}) class WrapperComponent {
  dataSource = [
    {
      catalogNumber: 'catalogNumber',
      size: 'size',
      itemDescription: 'itemDescription',
      manufacturer: 'manufacturer',
      isAlternate: true,
      originalItem: {
        catalogNumber: 'original-catalogNumber',
        size: 'original-size',
        itemDescription: 'original-itemDescription',
        manufacturer: 'original-manufacturer'
      }
    }
  ];
}

describe('ComponentNameCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DxDataGridModule, DxTemplateModule],
        declarations: [
          WrapperComponent,
          ComponentNameCellTemplateComponent,
          MockComponent(ComparisonItemComponent)
        ],
        providers: [
          provideZoneChangeDetection()
        ]
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should have data test tags for componentName cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('componentName');
  }));

  it('should display alternate icon', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const alternateImg = cellTemplate.querySelector('#alternateIcon') as HTMLImageElement;

    expect(alternateImg.src).toContain('assets/shared/images/alternate-item.svg');
  }));

  it('should hidden alternate icon', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;

    component.dataSource[0].isAlternate = false;
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const alternateImg = cellTemplate.querySelector('#alternateIcon') as HTMLImageElement;

    expect(alternateImg).toBe(null);
  }));

  it('should display comparison dialog on mouseEnter', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const alternateImg = cellTemplate.querySelector('#alternateIcon') as HTMLImageElement;

    alternateImg.dispatchEvent(new Event('mouseenter'));
    fixture.detectChanges();

    const comparisonDialog = cellTemplate.querySelector('#comparisonDialog') as HTMLImageElement;

    expect(comparisonDialog).not.toBe(null);
  }));

  it('should hidden comparison dialog on mouseLeave', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const alternateImg = cellTemplate.querySelector('#alternateIcon') as HTMLImageElement;

    alternateImg.dispatchEvent(new Event('mouseleave'));
    fixture.detectChanges();

    const comparisonDialog = cellTemplate.querySelector('#comparisonDialog') as HTMLImageElement;

    expect(comparisonDialog).toBe(null);
  }));
});
