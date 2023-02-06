import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@ngneat/transloco-locale';
import { DxDataGridModule, DxTemplateHost, DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { MockService } from 'ng-mocks';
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

describe('ContractorActionsWrapperComponent', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
  };

  beforeEach(waitForAsync(() => {
    const manageContractorsFacadeStub = MockService(ManageContractorsFacade, {
      openAssignPopUp: () => {},
      closeAssignPopUp: () => {},
      openUploadPopUp: () => {},
      closeUploadPopUp: () => {},
      openEditPopUp: () => {},
      closeEditPopUp: () => {},
    });
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        DxDataGridModule,
        DxTemplateModule,
        DxTooltipModule,
      ],
      declarations: [ContractorActionsCellTemplateComponent, WrapperComponent],
      providers: [
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleServiceStub,
        },
        { provide: ManageContractorsFacade, useFactory: () => manageContractorsFacadeStub },
      ],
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
});

describe('ContractorActionsTemplateComponent', () => {
  const translocoLocaleServiceStub = <any> {
    localizeNumber() {},
  };

  beforeEach(
    waitForAsync(() => {
      const manageContractorsFacadeStub = MockService(ManageContractorsFacade, {
        openAssignPopUp: () => {},
        closeAssignPopUp: () => {},
        openUploadPopUp: () => {},
        closeUploadPopUp: () => {},
        openEditPopUp: () => {},
        closeEditPopUp: () => {},
      });

      TestBed.configureTestingModule({
        declarations: [ContractorActionsCellTemplateComponent],
        providers: [
          {
            provide: TranslocoLocaleService,
            useFactory: () => translocoLocaleServiceStub
          },
          { provide: ManageContractorsFacade, useFactory: () => manageContractorsFacadeStub },
        ]
      }).compileComponents();
    })
  );

  describe('onAssignClick', () => {
      it(`should open assign popup`, () => {
        const fixture = TestBed.createComponent(ContractorActionsCellTemplateComponent);
        const component = fixture.componentInstance;

        component.onAssignClick();
      });
  });

  describe('onUploadClick', () => {
    it(`should open upload popup`, () => {
      const fixture = TestBed.createComponent(ContractorActionsCellTemplateComponent);
      const component = fixture.componentInstance;

      component.onUploadClick();
    });
  });

  describe('onEditClick', () => {
    it(`should open edit popup`, () => {
      const fixture = TestBed.createComponent(ContractorActionsCellTemplateComponent);
      const component = fixture.componentInstance;

      component.onEditClick();
    });
  });

});
