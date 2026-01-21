import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { SelectToiBuilderPropertiesComponent } from './select-toi-builder-properties.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent } from 'ng-mocks';
import { DxTagBoxComponent } from 'devextreme-angular';
import { BehaviorSubject } from 'rxjs';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';
import { AddModelDialogService } from '../../../services/add-model-dialog.service';
import { featureScopeName } from '../../../transloco.scope';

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
      ],
      providers: [{ provide: AddModelDialogService, useValue: addModelDialogServiceMock },
        provideZoneChangeDetection()
      ],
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

  it('should initialize description and warningMessage', () => {
    expect(component.description).toBe(`${featureScopeName}.newModelList.toiBuilder.description`);
    expect(component.warningMessage).toBe(`${featureScopeName}.newModelList.toiBuilder.warningMessage`);
  });

  describe('ngOnInit', () => {
    it('should subscribe to selectedToiBuilderProperties$ on ngOnInit', () => {
      createComponent();
      const selectedToiBuilderProperties: string[] = ['Assembly Code,Identity Data'];
      (addModelDialogService.selectedToiBuilderProperties$ as BehaviorSubject<string[]>).next(
        selectedToiBuilderProperties
      );
      component.ngOnInit();
      expect(component.selectedToiBuilderProperties).toEqual(selectedToiBuilderProperties);
    });
  });

  it('should emit close event on cancel', () => {
    createComponent();
    jest.spyOn(component.close, 'emit');
    component.cancel();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should emit continue event on continueToAddModel', () => {
    createComponent();
    jest.spyOn(component.continue, 'emit');
    component.continueToAddModel();
    expect(component.continue.emit).toHaveBeenCalled();
  });

  it('should remove tag on onTagRemoval', () => {
    createComponent();
    component.selectedToiBuilderProperties = [
      'Assembly Code,Identity Data',
      'Length,Other',
    ];
    component.onTagRemoval('Length,Other');
    expect(component.selectedToiBuilderProperties).toEqual(['Assembly Code,Identity Data']);
    expect(addModelDialogService.setSelectedToiBuilderProperties).toHaveBeenCalledWith(['Assembly Code,Identity Data']);
  });

  it('should update selectedToiBuilderProperties on onValueChange', () => {
    const event = { value: ['Assembly Code,Identity Data', 'New Property'] };
    createComponent();
    component.selectedToiBuilderProperties = ['Assembly Code,Identity Data'];
    component.onValueChange(event);
    expect(addModelDialogService.setSelectedToiBuilderProperties).toHaveBeenCalledWith(['Assembly Code,Identity Data', 'New Property']);
  });

  it('should not update selectedToiBuilderProperties on onValueChange for template change', () => {
    const event = { value: ['Assembly Code,Identity Data', 'New Property'] };
    createComponent();
    component.selectedToiBuilderProperties = ['New Property','Assembly Code,Identity Data'];
    component.onValueChange(event);
    expect(addModelDialogService.setSelectedToiBuilderProperties).not.toHaveBeenCalled();
  });

  it('should complete unsubscribe$ on destroy', () => {
    createComponent();
    const completeSpy = jest.spyOn(component['unsubscribe$'], 'complete');
    component.ngOnDestroy();
    expect(completeSpy).toHaveBeenCalled();
  });
});
