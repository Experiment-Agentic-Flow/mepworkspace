import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { DxPopupComponent, DxPopupModule, DxScrollViewComponent } from 'devextreme-angular';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { SelectModelPropertiesComponent } from '../select-model-properties/select-model-properties.component';
// import { StateService } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { StateService } from '../../../application-services/state.service'
import { createAction } from '@ngrx/store';
import { ListOptions} from '../select-model-properties/select-model-properties.component'

describe('AddModelsComponent', () => {
  let component: SelectModelPropertiesComponent;
  let fixture: ComponentFixture<SelectModelPropertiesComponent>;
  let stateService: StateService;
  let applicationStateService: StateService

  beforeEach(async () => {
    stateService = MockService(StateService, {});
    spyOnAllFunctions(stateService);
    const property = ['Class,Tekla Common', 'Weight,Tekla Quantity'];
    stateService = MockService(StateService, {
      model3DProperties$: of(property),
    });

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

  it('should add property to selected properties', () => {
    createComponent();
    component.selectedProperties = [];
    component.propertyChanged('Class,Tekla Common', { target: { checked: true } });
    expect(component.selectedProperties).toEqual(['Class,Tekla Common']);
  });

  it('should remove property from selected properties', () => {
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
  
  it('should get the correct text from the search field', () => {
    fixture.whenStable().then(() => {
      fixture.detectChanges();

      component.getSearchText();
      const searchWord: ListOptions = component.list?.changedOptions;
      expect(component.searchText).toBe(searchWord.searchValue);
    })
  })

});
