import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { DxPopupComponent, DxPopupModule, DxScrollViewComponent } from 'devextreme-angular';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { SelectModelPropertiesComponent } from '../select-model-properties/select-model-properties.component';
import { StateService } from '../../../application-services/state.service'

describe('AddModelsComponent', () => {
  let component: SelectModelPropertiesComponent;
  let fixture: ComponentFixture<SelectModelPropertiesComponent>;
  let stateService: StateService;

  beforeEach(async () => {
    const property = ['Class,Tekla Common', 'Weight,Tekla Quantity'];
    stateService = MockService(StateService, {
      model3DProperties$: of(property),
    });
    spyOnAllFunctions(stateService);

    await TestBed.configureTestingModule({
      declarations: [
        SelectModelPropertiesComponent,
        MockComponent(DxPopupComponent),
        MockComponent(DxScrollViewComponent),
      ],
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
        { provide: StateService, useValue: stateService }
      ],
    }).compileComponents();

  });

  function createComponent() {
    fixture = TestBed.createComponent(SelectModelPropertiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.close, 'emit');
    spyOn(component.continue, 'emit');
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
    expect(component.properties).toEqual([{id: 'Class,Tekla Common', name: 'Class', setName: 'Tekla Common'},{id: 'Weight,Tekla Quantity', name: 'Weight', setName: 'Tekla Quantity'}]);
  });

  it('should emit close event', () => {
    createComponent();
    component.cancelAddPropertiesModal();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should emit continue event', () => {
    createComponent();
    component.selectedProperties = ['Class,Tekla Common', 'Weight,Tekla Quantity'];
    component.onContinueToAddProperties();
    expect(component.continue.emit).toHaveBeenCalled();
  })

  it('should add property to selected properties when checkbox is checked', () => {
    createComponent();
    component.selectedProperties = [];
    component.propertyChanged('Class,Tekla Common', { target: { checked: true } });
    expect(component.selectedProperties).toEqual(['Class,Tekla Common']);
  });

  it('should remove property from selected properties when checkbox is unchecked', () => {
    createComponent();
    component.selectedProperties = ['Class,Tekla Common'];
    component.propertyChanged('Class,Tekla Common', { target: { checked: false } });
    expect(component.selectedProperties).toEqual([]);
  });

  it('should not remove property from selected properties if not exists', () => {
    createComponent();
    component.selectedProperties = ['Weight,Tekla Quantity']
    component.propertyChanged('Class,Tekla Common', { target: { checked: false } });
    expect(component.selectedProperties).toEqual(['Weight,Tekla Quantity']);
  });

  it('should disable the property checkboxes when selected properties length is equal to max properties allowed', () => {
    createComponent();
    component.selectedProperties = [...Array(component.maxProperties - 1)].map((_, i) => `Class,Tekla Common ${i}`);
    component.propertyChanged('Weight,Tekla Quantity', { target: { checked: true } });
    expect(component.disableProperty).toBeTrue();
  });

  it('should not disable the property checkboxes when selected properties length is less than max properties allowed', () => {
    const propertyId = 'test';
    component.selectedProperties = [...Array(component.maxProperties - 2)].map((_, i) => `Class,Tekla Common ${i}`);
    component.propertyChanged('Weight,Tekla Quantity', { target: { checked: true } });
    expect(component.disableProperty).toBeFalse();
  });

});
