import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { DistributorStockCellTemplateComponent } from './distributor-stock-cell-template.component';
import { DxTooltipComponent } from 'devextreme-angular';
import { Component } from '@angular/core';

describe('DistributorStockPriceCellTemplateComponent', () => {
  let fixture: ComponentFixture<DistributorStockCellTemplateComponent>;

  @Component({
    template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column dataField="distributorStock" cellTemplate="distributorStockTemplate"></dxi-column>
    <mep-distributor-stock-cell-tempalte></mep-distributor-stock-cell-tempalte>
  </dx-data-grid>`,
  })

  class WrapperComponent {
    dataSource = [
      {
        projectId: 'projectId',
        projectName: 'test'
      }
    ];
  };

  const distributors: {
    distributorId: string;
    supplierQuantity: number
  }[] = [
      {
        distributorId: '1',
        supplierQuantity: 100
      },
      {
        distributorId: '2',
        supplierQuantity: 0
      },
      {
        distributorId: '3',
        supplierQuantity: null
      },
    ];




  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [DistributorStockCellTemplateComponent, DxTooltipComponent, WrapperComponent]
      }).compileComponents();

      fixture = TestBed.createComponent(DistributorStockCellTemplateComponent);
    })
  );


  describe('getDistributorStockImage', () => {

    [
      { id: '1', imageSource: 'assets/shared/images/tick.svg' },
      { id: '2', imageSource: 'assets/shared/images/close.svg' },
      { id: '3', imageSource: 'assets/shared/images/not-allowed.svg' }
    ].forEach((testCase) => {
      it('should show correct image based on distributor stock', () => {
        const distributorStockImage = fixture.componentInstance.getDistributorStockImage(testCase.id, distributors);
        expect(distributorStockImage).toEqual(testCase.imageSource);
      })
    })

  });

  describe('getDistributorStockName', () => {

    [
      { id: '1', name: 'Item stock > 0' },
      { id: '2', name: 'Item not in stock' },
      { id: '3', name: 'Distributor not participating in stock quantity' }
    ].forEach((testCase) => {
      it('should show correct name based on distributor stock', () => {
        const distributorStockName = fixture.componentInstance.getDistributorStockName(testCase.id, distributors);
        expect(distributorStockName).toEqual(testCase.name);
      })
    })
  });

  describe('getDistributorStockId', () => {

    [
      { id: '1', imageId: 'itemStock' },
      { id: '2', imageId: 'itemNotInStock' },
      { id: '3', imageId: 'distributorNotParticipating' }
    ].forEach((testCase) => {
      it('should show correct name based on distributor stock', () => {
        const distributorStockImage = fixture.componentInstance.getDistributorStockId(testCase.id, distributors);
        expect(distributorStockImage).toEqual(testCase.imageId);
      })
    })
  });

  describe('getDistributorStock tooltip', () => {
    [
      { id: '1', tooltip: 'Item stock > 0' },
      { id: '2', tooltip: 'Item not in stock' },
      { id: '3', tooltip: 'Distributor not participating in stock quantity' }
    ].forEach((testCase) => {
      fit('should display projectName value from anchor tag', fakeAsync(() => {
        const fixture = TestBed.createComponent(WrapperComponent);
        fixture.detectChanges();

        tick(100);

        const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
        const projectElement = cellTemplate.querySelector('.dx-tooltip') as HTMLAnchorElement;
        expect(projectElement.innerText.trim()).toEqual(testCase.tooltip);
      }));
    });
  });
})
