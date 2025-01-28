import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectToiBuilderPropertiesComponent } from './select-toi-builder-properties.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Mock, MockComponent } from 'ng-mocks';
import { DxTagBoxComponent, DxTagBoxModule } from 'devextreme-angular';
import { AddModelDialogService } from '../../../add-model-dialog-services/add-model-dialog.service';
import { BehaviorSubject } from 'rxjs';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';

describe(SelectToiBuilderPropertiesComponent.name, () => {
  let component: SelectToiBuilderPropertiesComponent;
  let fixture: ComponentFixture<SelectToiBuilderPropertiesComponent>;
  let addModelDialogService: jest.Mocked<AddModelDialogService>;
  const selectedModelProperties$ = new BehaviorSubject<PropertyInfo[]>([]);
  const selectedToiBuilderProperties$ = new BehaviorSubject<string[]>([]);

  const addModelDialogServiceMock = {
    setSelectedToiBuilderProperties: jest.fn(),
    selectedModelProperties$: selectedModelProperties$.asObservable(),
    selectedToiBuilderProperties$: selectedToiBuilderProperties$.asObservable(),
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SelectToiBuilderPropertiesComponent,
        MockComponent(DxTagBoxComponent),
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxTagBoxModule
      ],
      providers: [
        { provide: AddModelDialogService, useValue: addModelDialogServiceMock }
      ]
    })
      .compileComponents();
      addModelDialogService = TestBed.inject(AddModelDialogService) as jest.Mocked<AddModelDialogService>;
  });

  function createComponent() {
    fixture = TestBed.createComponent(SelectToiBuilderPropertiesComponent);
    component = fixture.componentInstance;
    component.selectedProperties = [{ id: 'Class,Tekla Common', name: 'Class', setName: 'Tekla Common', type: 'string' }, { id: 'Weight,Tekla Quantity', name: 'Weight', setName: 'Tekla Quantity', type: 'number'}];
    fixture.detectChanges();

    jest.spyOn(component.close, 'emit').mockImplementation(() => {});
    jest.spyOn(component.continue, 'emit').mockImplementation(() => {});
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should initialize and set selected properties and ToiBuilder properties on ngOnInit', () => {
      // Arrange
      const selectedProperties: PropertyInfo[] = [{ id: '1', name: 'Property1', setName: 'Set1', type: 'string' }];
      const selectedToiBuilderProperties: string[] = ['1'];
      const selectedModelProperties$ = new BehaviorSubject<PropertyInfo[]>(selectedProperties);
      const selectedToiBuilderProperties$ = new BehaviorSubject<string[]>(selectedToiBuilderProperties);
      addModelDialogService.selectedModelProperties$ = selectedModelProperties$.asObservable();
      addModelDialogService.selectedToiBuilderProperties$ = selectedToiBuilderProperties$.asObservable();
      jest.spyOn(component, 'reconcileSelectedProperties');
  
      // Act
      component.ngOnInit();
      fixture.detectChanges();
  
      // Assert
      expect(component.selectedProperties).toEqual(selectedProperties);
      expect(component.selectedToiBuilderProperties).toEqual(selectedToiBuilderProperties);
      expect(component.reconcileSelectedProperties).toHaveBeenCalled();
    });
  });

  it('should emit close event', () => {
    createComponent();
    component.cancel();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should emit continue event', () => {
    createComponent();
    component.selectedToiBuilderProperties = ['Class,Tekla Common', 'Weight,Tekla Quantity'];
    component.continueToAddModel();
    expect(component.continue.emit).toHaveBeenCalled();
  });

  it('should remove tag from selectedToiBuilderProperties', () => {
    createComponent();
    component.selectedToiBuilderProperties = ['Class,Tekla Common', 'Weight,Tekla Quantity'];

    component.onTagRemoval('Class,Tekla Common');
    
    expect(component.selectedToiBuilderProperties).toEqual(['Weight,Tekla Quantity']);
  });

  it('should send selectedToiBuilderProperties to addModelDialogService and emit continue event', () => {
    createComponent();
    component.selectedToiBuilderProperties = ['Class,Tekla Common', 'Weight,Tekla Quantity'];

    component.continueToAddModel();

    expect(addModelDialogService.setSelectedToiBuilderProperties).toHaveBeenCalledWith(['Class,Tekla Common', 'Weight,Tekla Quantity']);
    expect(component.continue.emit).toHaveBeenCalled();
  });

  describe('reconcileSelectedProperties', () => {
    it('should remove the non selected properties from selectedToiBuilderProperties', () => {
      createComponent();
      component.selectedToiBuilderProperties = ['Class,Tekla Common', 'Weight,Tekla Quantity'];
      component.selectedProperties = [{ id: 'Weight,Tekla Quantity', name: 'Weight', setName: 'Tekla Quantity', type: 'number'}];

      component.reconcileSelectedProperties();

      expect(component.selectedToiBuilderProperties).toEqual(['Weight,Tekla Quantity']);
    });
  });

  describe('ngOnDestroy', () => {
    it('should complete unsubscribe$ on ngOnDestroy', () => {
      jest.spyOn(component['unsubscribe$'], 'next');
      jest.spyOn(component['unsubscribe$'], 'complete');
  
      component.ngOnDestroy();
  
      expect(component['unsubscribe$'].next).toHaveBeenCalled();
      expect(component['unsubscribe$'].complete).toHaveBeenCalled();
    });
  });

});
