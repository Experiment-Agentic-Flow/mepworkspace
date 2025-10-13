import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { CellValidationEditTemplateComponent } from './cell-validation-edit-template.component';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { Component } from '@angular/core';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxDataGridModule, DxNumberBoxComponent, DxTooltipModule } from 'devextreme-angular';
import { MockComponent, MockService } from 'ng-mocks';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { QuantityTakeoffItemQuantitiesFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';

@Component({
  template: ` <dx-data-grid id="gridContainer" [dataSource]="dataSource" [columns]="columns">
    <mep-cell-validation-edit-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-cell-validation-edit-template>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [];
  columns = [];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;
}
@Component({
    selector: 'svg-icon', template: '',
    standalone: false
})
class SvgIconComponentStub {}


describe('CellValidationEditTemplateComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;
  let quantityTakeoffItemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade;
  let cellValidationEditTemplateFixture: ComponentFixture<CellValidationEditTemplateComponent>;
  let cellValidationEditTemplateComponent: CellValidationEditTemplateComponent;

  beforeEach(async () => {
    quantityTakeoffItemQuantitiesFacade = MockService(QuantityTakeoffItemQuantitiesFacade);
    jest.spyOn(quantityTakeoffItemQuantitiesFacade, 'removeCommittedAnnotationGroup');
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxDataGridModule,
        DxTooltipModule,
        TranslocoLocaleModule,
      ],
      declarations: [
        CellValidationEditTemplateComponent,
        DxTemplateTestDoubleDirective,
        WrapperComponent,
        SvgIconComponentStub,
        MockComponent(DxNumberBoxComponent),
      ],
      providers: [
        provideTranslocoLocale(),
        { provide: QuantityTakeoffItemQuantitiesFacade, useValue: quantityTakeoffItemQuantitiesFacade }
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(WrapperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

   function createComponent() {
     cellValidationEditTemplateFixture = TestBed.createComponent(CellValidationEditTemplateComponent);
     cellValidationEditTemplateComponent = cellValidationEditTemplateFixture.componentInstance;
     cellValidationEditTemplateFixture.detectChanges();
    }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the annotation icon when hasAnnotation is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const dataSourceRow = { count: { isReadOnly: false, value: 10, hasAnnotation: true }};
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'count.value',
        name: 'count',
        cellTemplate: 'cellValidationEditTemplate',
      },
    ];

    fixture.detectChanges();
    tick(100);
    fixture.detectChanges();

    const annotationIcon = fixture.debugElement.nativeElement.querySelector(
      '#takeoffQuantityAnnotationIcon'
    ) as HTMLDivElement;

    expect(annotationIcon).toBeDefined();
  }));

  it('should display tooltip on the annotation icon when hasAnnotation is true', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    const dataSourceRow = { count: { isReadOnly: false, value: 10, hasAnnotation: true }};
    component.dataSource = [dataSourceRow];
    component.columns = [
      {
        dataField: 'count.value',
        name: 'count',
        cellTemplate: 'cellValidationEditTemplate',
      },
    ];
    fixture.detectChanges();
    tick(100);

    const takeoffQuantityAnnotationIconTooltip = fixture.debugElement.nativeElement.querySelector(
      '#takeoffQuantityAnnotationIconTooltip'
    ) as HTMLElement;

    expect(takeoffQuantityAnnotationIconTooltip).toBeDefined();
  }));

  it('onDataChange() should  call setValue()', () => {
    const fixture = TestBed.createComponent(CellValidationEditTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const cellInfo: any = { value: ['1', '2', '3'], data: { sizes: ['1', '2', '3'] }, setValue: () => {} };
    const setSpy = jest.spyOn(cellInfo, 'setValue');
    component.onDataChange({ value: 2 }, cellInfo);

    expect(setSpy).toHaveBeenCalled();
  });

   describe('onCancelAnnotationClick', () => {
     beforeEach(() => {
       createComponent();
     });

     it('should call removeCommittedAnnotationGroup when annotation exists', () => {
       // Arrange
       const cellWithAnnotation = {
         column: { name: 'count' },
         data: {
           count: {
             hasAnnotation: true,
             quantityTakeoffId: 'test-annotation-id-123',
           },
         },
       };

       // Act
       cellValidationEditTemplateComponent.onCancelAnnotationClick(cellWithAnnotation);

       // Assert
       expect(quantityTakeoffItemQuantitiesFacade.removeCommittedAnnotationGroup).toHaveBeenCalledWith(
         'test-annotation-id-123'
       );
     });

     it('should not call removeCommittedAnnotationGroup when cell has no annotation', () => {
       // Arrange
       const cellWithoutAnnotation = {
         column: { name: 'count' },
         data: {
           count: {
             hasAnnotation: false,
             quantityTakeoffId: null,
           },
         },
       };

       // Act
       cellValidationEditTemplateComponent.onCancelAnnotationClick(cellWithoutAnnotation);

       // Assert
       expect(quantityTakeoffItemQuantitiesFacade.removeCommittedAnnotationGroup).not.toHaveBeenCalled();
     });

     it('should not call removeCommittedAnnotationGroup when hasAnnotation is true but quantityTakeoffId is missing', () => {
       // Arrange
       const cellWithMissingId = {
         column: { name: 'count' },
         data: {
           count: {
             hasAnnotation: true,
             // quantityTakeoffId is undefined
           },
         },
       };

       // Act
       cellValidationEditTemplateComponent.onCancelAnnotationClick(cellWithMissingId);

       // Assert
       expect(quantityTakeoffItemQuantitiesFacade.removeCommittedAnnotationGroup).not.toHaveBeenCalled();
     });

     it('should not throw error when cell data structure is incomplete', () => {
       // Arrange
       const incompleteCell = {
         column: { name: 'count' },
         // data is missing
       };

       // Act & Assert
       expect(() => {
         cellValidationEditTemplateComponent.onCancelAnnotationClick(incompleteCell);
       }).not.toThrow();

       expect(quantityTakeoffItemQuantitiesFacade.removeCommittedAnnotationGroup).not.toHaveBeenCalled();
     });
   });
});
