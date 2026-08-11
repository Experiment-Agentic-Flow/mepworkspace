import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { DistributorActionsCellTemplateComponent } from './distributor-actions-cell-template.component';
import { TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { DistributorsGridComponent } from '../distributors-grid.component';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();
@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column dataField="actions" cellTemplate="actionsTemplate"></dxi-data-grid-column>
    <mep-actions-template></mep-actions-template>
  </dx-data-grid>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class WrapperComponent {
  dataSource = [
    {
      id: 'relationshipId',
      erpVendorCode: '123',
      distributor: {
        id: '1',
        name: 'dstributor',
      },
    },
  ];
}

describe('DistributorActionsCellTemplateComponent', () => {
  beforeEach(waitForAsync(() => {
    const distributorManagementFacadeStub = MockService(DistributorManagementFacade, {
      selectedRelationship() {},
    });

    const distributorGridStub = MockComponent(DistributorsGridComponent);

    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule],
      declarations: [WrapperComponent, DistributorActionsCellTemplateComponent],
      providers: [
        { provide: DistributorManagementFacade, useFactory: () => distributorManagementFacadeStub },
        { provide: DistributorsGridComponent, useFactory: () => distributorGridStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  }));

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should have data test tags for description cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('actions');
  }));

  it('should display edit button', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const editButton = cellTemplate.querySelector('#editButton') as HTMLImageElement;

    expect(editButton).toBeTruthy();
  }));

  it('should be called selectedRelationshipId when edit button was clicked', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const facade = TestBed.inject(DistributorManagementFacade);

    jest.spyOn(facade, 'selectedRelationship');
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const editButton = cellTemplate.querySelector('#editButton') as HTMLImageElement;

    editButton.click();

    tick(100);

    expect(editButton).toBeTruthy();
    expect(facade.selectedRelationship).toHaveBeenCalledWith({
      id: 'relationshipId',
      erpVendorCode: '123',
      distributor: { id: '1', name: 'dstributor' },
    });
  }));
});
