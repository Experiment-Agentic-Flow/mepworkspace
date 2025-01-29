import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectToiBuilderPropertiesComponent } from './select-toi-builder-properties.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Mock, MockComponent } from 'ng-mocks';
import { DxTagBoxComponent, DxTagBoxModule } from 'devextreme-angular';
import { BehaviorSubject } from 'rxjs';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';
import { AddModelDialogService } from '../../../services/add-model-dialog.service';

describe(SelectToiBuilderPropertiesComponent.name, () => {
  let component: SelectToiBuilderPropertiesComponent;
  let fixture: ComponentFixture<SelectToiBuilderPropertiesComponent>;
  let addModelDialogService: jest.Mocked<AddModelDialogService>;

  beforeEach(async () => {
    const addModelDialogServiceMock = {
      selectedModelProperties$: new BehaviorSubject<PropertyInfo[]>([]),
      selectedToiBuilderProperties$: new BehaviorSubject<string[]>([]),
      setSelectedToiBuilderProperties: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [SelectToiBuilderPropertiesComponent, MockComponent(DxTagBoxComponent)],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxTagBoxModule,
      ],
      providers: [{ provide: AddModelDialogService, useValue: addModelDialogServiceMock }],
    }).compileComponents();

    addModelDialogService = TestBed.inject(AddModelDialogService) as jest.Mocked<AddModelDialogService>;
  });

  function createComponent() {
    fixture = TestBed.createComponent(SelectToiBuilderPropertiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    jest.spyOn(component.close, 'emit').mockImplementation(() => {});
    jest.spyOn(component.continue, 'emit').mockImplementation(() => {});
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should subscribe to selectedModelProperties$ and selectedToiBuilderProperties$ on init', () => {
      createComponent();
      const selectedProperties: PropertyInfo[] = [
        { id: 'Assembly Code,Identity Data', name: 'Assembly Code', setName: 'Identity Data', type: 'string' },
        { id: 'Length,Other', name: 'Length', setName: 'Other', type: 'number' },
        { id: 'Width,Other', name: 'Width', setName: 'Other', type: 'number' },
      ];
      const selectedToiBuilderProperties: string[] = ['Assembly Code,Identity Data'];
  
      (addModelDialogService.selectedModelProperties$ as BehaviorSubject<PropertyInfo[]>).next(selectedProperties);
      (addModelDialogService.selectedToiBuilderProperties$ as BehaviorSubject<string[]>).next(selectedToiBuilderProperties);
  
      component.ngOnInit();
  
      expect(component.selectedProperties).toEqual(selectedProperties);
      expect(component.selectedToiBuilderProperties).toEqual(selectedToiBuilderProperties);
    });
  });

  it('should emit close event on cancel', () => {
    createComponent();
    jest.spyOn(component.close, 'emit');
    component.cancel();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should set selectedToiBuilderProperties and emit continue event on continueToAddModel', () => {
    createComponent();
    jest.spyOn(component.continue, 'emit');
    component.continueToAddModel();
    expect(addModelDialogService.setSelectedToiBuilderProperties).toHaveBeenCalledWith(component.selectedToiBuilderProperties);
    expect(component.continue.emit).toHaveBeenCalled();
  });

  it('should remove tag on onTagRemoval', () => {
    createComponent();
    component.selectedToiBuilderProperties = ['1', '2', '3'];
    component.onTagRemoval('2');
    expect(component.selectedToiBuilderProperties).toEqual(['1', '3']);
  });

  it('should reconcile selected properties', () => {
    createComponent();
    component.selectedProperties = [{ id: '1', name: 'Property1', setName: 'Set1', type: 'number' }];
    component.selectedToiBuilderProperties = ['1', '2'];
    component.reconcileSelectedProperties();
    expect(component.selectedToiBuilderProperties).toEqual(['1']);
  });

  it('should complete unsubscribe$ on destroy', () => {
    createComponent();
    const completeSpy = jest.spyOn(component['unsubscribe$'], 'complete');
    component.ngOnDestroy();
    expect(completeSpy).toHaveBeenCalled();
  });
});
