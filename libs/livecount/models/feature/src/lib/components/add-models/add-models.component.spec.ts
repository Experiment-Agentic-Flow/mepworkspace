import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { AddModelsComponent } from './add-models.component';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupComponent, DxPopupModule, DxScrollViewComponent } from 'devextreme-angular';
import { MappingQuantities } from '../../assets/default-data/mapping-quantities';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { of } from 'rxjs';

describe('AddModelsComponent', () => {
  let component: AddModelsComponent;
  let fixture: ComponentFixture<AddModelsComponent>;
  let modelsFacade: ModelsFacade;
  let estimatesApiStub = MockService(EstimatesApi);
  estimatesApiStub.selectedEstimate$ = of({
    measurementSystem: MeasurementSystem.MetricScale,
  } as Estimate);

  beforeEach(async () => {
    modelsFacade = MockService(ModelsFacade);
    spyOnAllFunctions(modelsFacade);

    await TestBed.configureTestingModule({
      declarations: [AddModelsComponent, MockComponent(DxPopupComponent), MockComponent(DxScrollViewComponent)],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxPopupModule,
      ],
      providers: [
        { provide: ModelsFacade, useValue: modelsFacade },
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AddModelsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.close, 'emit');
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should toggle add model modal', () => {
    createComponent();
    component.isSelectModelModalVisible = true;
    component.toggleAddModelModal();
    expect(component.isSelectModelModalVisible).toBeFalse();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should toggle select item types modal', () => {
    createComponent();
    component.isSelectItemTypesModalVisible = true;
    component.toggleSelectItemTypesModal();
    expect(component.isSelectItemTypesModalVisible).toBeFalse();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should toggle select properties modal', () => {
    createComponent();
    component.isSelectPropertiesModalVisible = true;
    component.toggleSelectPropertiesModal();
    expect(component.isSelectPropertiesModalVisible).toBeFalse();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should toggle map quantities modal', () => {
    createComponent();
    component.isMapQuantitiesModalVisible = true;
    component.toggleMapQuantitiesModal();
    expect(component.isMapQuantitiesModalVisible).toBeFalse();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should toggle select toi builder properties modal', () => {
    createComponent();
    component.isSelectToiBuilderPropertiesModalVisible = true;
    component.toggleSelectToiBuilderPropertiesModal();
    expect(component.isSelectToiBuilderPropertiesModalVisible).toBeFalse();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should continue to add item types', () => {
    createComponent();
    component.selectedModelDetails = {
      allFilesPromises: [],
      selectedEstimateId: 'selected_estimate_Id',
      selectedProjectId: 'selected_project_Id',
      selectedCustomerId: 'customerId',
    };
    component.toggleAddModelModal();
    component.toggleSelectItemTypesModal();
    expect(component.isSelectModelModalVisible).toBeFalse();
    expect(component.isSelectItemTypesModalVisible).toBeTrue();
  });

  describe('addModels()', () => {
    it('should read the selected file and add model', fakeAsync(() => {
      createComponent();
      component.isSelectToiBuilderPropertiesModalVisible = true;
      component.selectedModelDetails = {
        allFilesPromises: [
          Promise.resolve({
            blob: new Blob(['hello world'], { type: 'text/plain' }),
            fileName: 'file_name',
            connectFileId: 'file_Id',
          }),
        ],
        selectedEstimateId: 'selected_estimate_Id',
        selectedProjectId: 'selected_project_Id',
        selectedCustomerId: 'customerId',
      };
      component.addModel(['Class,Tekla Common', 'Weight,Tekla Quantity']);

      flush();
      expect(component.isSelectToiBuilderPropertiesModalVisible).toBeFalsy();
      expect(component.close.emit).toHaveBeenCalledTimes(1);
    }));

    it('should not add model if load file thumbnail from Trimble Connect fails', fakeAsync(() => {
      createComponent();
      component.selectedModelDetails = {
        allFilesPromises: [Promise.reject('error')],
        selectedEstimateId: 'selected_estimate_Id',
        selectedProjectId: 'selected_project_Id',
        selectedCustomerId: 'customerId',
      };
      component.addModel([]);

      flush();
      expect(component.close.emit).toHaveBeenCalledTimes(1);
      expect(modelsFacade.addModel).not.toHaveBeenCalled();
    }));
  });

  it('should continue To Add Item Types popup on click of continue button on Add Model popup', () => {
    createComponent();
    component.continueToAddItemTypes({
      allFilesPromises: [],
      selectedEstimateId: 'selected_estimate_Id',
      selectedProjectId: 'selected_project_Id',
      selectedCustomerId: 'customerId',
    });
    expect(component.isSelectModelModalVisible).toBeFalse();
    expect(component.isSelectItemTypesModalVisible).toBeTrue();
  });

  it('should exit on clicking cancel button on select properties modal', () => {
    createComponent();
    component.isSelectPropertiesModalVisible = true;
    component.toggleSelectPropertiesModal();
    expect(component.isSelectPropertiesModalVisible).toBeFalse();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should continue to Add properties popup on click of continue button in Add Model Popup', () => {
    createComponent();
    component.continueToAddProperties(['other', 'beam', 'column']);
    component.isSelectItemTypesModalVisible = true;
    component.isSelectPropertiesModalVisible = false;
    component.toggleSelectItemTypesModal();
    expect(component.isSelectItemTypesModalVisible).toBeFalse();
    component.toggleSelectPropertiesModal();
    expect(component.isSelectPropertiesModalVisible).toBeTrue();
    component.selectedItemTypes = ['other', 'beam', 'column'];
  });

  it('should continue to map quantities modal on click of continue button in Add Properites modal', () => {
    createComponent();
    component.isSelectToiBuilderPropertiesModalVisible = false;
    component.continueToMapQuantities([
      { id: 'Class,Tekla Common', name: 'Class', setName: 'Tekla Common', type: 'string' },
    ]);
    expect(component.isMapQuantitiesModalVisible).toBeTrue();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should exit on clicking cancel button on map quantities modal', () => {
    createComponent();
    component.isMapQuantitiesModalVisible = true;
    component.toggleMapQuantitiesModal();
    expect(component.isMapQuantitiesModalVisible).toBeFalse();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should continue to TOI builder properties  modal on click of continue button in map quantities modal', () => {
    createComponent();
    const quantityMappings = [{ quantityName: MappingQuantities.width, mappingFields: ['Frame Width,Construction'] }];
    component.isSelectToiBuilderPropertiesModalVisible = false;
    component.isMapQuantitiesModalVisible = true;
    component.continueToAddToiBuilderProperties(quantityMappings);
    expect(component.isMapQuantitiesModalVisible).toBeFalse();
    expect(component.isSelectToiBuilderPropertiesModalVisible).toBeTrue();
    expect(component.mappedQuantities).toEqual(quantityMappings);
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should exit on clicking cancel button on TOI builder properties modal', () => {
    createComponent();
    component.isSelectToiBuilderPropertiesModalVisible = true;
    component.toggleSelectToiBuilderPropertiesModal();
    expect(component.isSelectToiBuilderPropertiesModalVisible).toBeFalse();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should set isMetricJob to true if selectedEstimate is metric type', () => {
    estimatesApiStub.selectedEstimate$ = of({
      measurementSystem: MeasurementSystem.MetricScale,
    } as Estimate);
    createComponent();
    expect(component.isMetricJob).toBeTrue();
  });

  it('should set isMetricJob to false if selectedEstimate is not metric type', () => {
    estimatesApiStub.selectedEstimate$ = of({
      measurementSystem: MeasurementSystem.UsScale,
    } as Estimate);
    createComponent();
    expect(component.isMetricJob).toBeFalse();
  });
});
