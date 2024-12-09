import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectToiBuilderPropertiesComponent } from './select-toi-builder-properties.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Mock, MockComponent } from 'ng-mocks';
import { DxTagBoxComponent, DxTagBoxModule } from 'devextreme-angular';

describe(SelectToiBuilderPropertiesComponent.name, () => {
  let component: SelectToiBuilderPropertiesComponent;
  let fixture: ComponentFixture<SelectToiBuilderPropertiesComponent>;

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
    })
      .compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(SelectToiBuilderPropertiesComponent);
    component = fixture.componentInstance;
    component.selectedProperties = [{ id: 'Class,Tekla Common', name: 'Class', setName: 'Tekla Common', type: 'string' }, { id: 'Weight,Tekla Quantity', name: 'Weight', setName: 'Tekla Quantity', type: 'number'}];
    component.ngOnChanges();
    fixture.detectChanges();

    spyOn(component.close, 'emit');
    spyOn(component.continue, 'emit');
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
    expect(component.properties).toEqual([{ id: 'Class,Tekla Common', name: 'Class', setName: 'Tekla Common', type: 'string' }, { id: 'Weight,Tekla Quantity', name: 'Weight', setName: 'Tekla Quantity', type: 'number'}]);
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

  describe('reconcileSelectedProperties', () => {
    it('should remove the non selected properties from selectedToiBuilderProperties', () => {
      createComponent();
      component.selectedToiBuilderProperties = ['Class,Tekla Common', 'Weight,Tekla Quantity'];
      component.selectedProperties = [{ id: 'Weight,Tekla Quantity', name: 'Weight', setName: 'Tekla Quantity', type: 'number'}];

      component.reconcileSelectedProperties();

      expect(component.selectedToiBuilderProperties).toEqual(['Weight,Tekla Quantity']);
    });
  });

});
