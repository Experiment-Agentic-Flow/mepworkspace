import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { AddModelsComponent } from './add-models.component';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxPopupComponent, DxPopupModule, DxScrollViewComponent } from 'devextreme-angular';

describe('AddModelsComponent', () => {
  let component: AddModelsComponent;
  let fixture: ComponentFixture<AddModelsComponent>;
  let modelsFacade: ModelsFacade;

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
      providers: [{ provide: ModelsFacade, useValue: modelsFacade }],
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
    it('should load file thumbnail from Trimble Connect and add model', fakeAsync(() => {
      createComponent();
      component.isSelectItemTypesModalVisible = true;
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
      component.addModel(['slab']);

      flush();
      expect(component.isSelectItemTypesModalVisible).toBeFalsy();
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
    component.selectToiBuilderPropertiesModalVisible = false;
    component.continueToMapQuantities(['Class,Tekla Common', 'Weight,Tekla Quantity']);
    expect(component.mapQuantitiesModalVisible).toBeTrue();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should exit on clicking cancel button on map quantities modal', () => {
    createComponent();
    component.mapQuantitiesModalVisible = true;
    component.toggleMapQuantitiesModal();
    expect(component.mapQuantitiesModalVisible).toBeFalse();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should continue to TOI builder properties  modal on click of continue button in map quantities modal', () => {
    createComponent();
    component.mapQuantitiesModalVisible = false;
    component.continueToAddToiBuilderProperties();
    expect(component.selectToiBuilderPropertiesModalVisible).toBeTrue();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should exit on clicking cancel button on TOI builder properties modal', () => {
    createComponent();
    component.selectToiBuilderPropertiesModalVisible = true;
    component.toggleSelectToiBuilderPropertiesModal();
    expect(component.selectToiBuilderPropertiesModalVisible).toBeFalse();
    expect(component.close.emit).toHaveBeenCalled();
  });
});
