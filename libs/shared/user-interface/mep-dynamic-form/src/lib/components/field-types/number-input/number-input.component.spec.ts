import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomNumberInputFieldTypeComponent } from './number-input.component';
import { DxNumberBoxComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';

describe('MepDynamicFormComponent', () => {
  let component: CustomNumberInputFieldTypeComponent;
  let fixture: ComponentFixture<CustomNumberInputFieldTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        CustomNumberInputFieldTypeComponent,
        MockComponent(DxNumberBoxComponent),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CustomNumberInputFieldTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {    
    expect(component).toBeTruthy();
  });

  describe('get inputType', () => {    
    it('should return the input type provided in the additional properties in the base class', () => {    
      spyOnProperty(component, "props").and.returnValue({
        type: "test"
      });
      expect(component.inputType).toEqual('test');
    });

    it('should return "text" of the input type provided in the additional properties hasnt been set', () => {    
      spyOnProperty(component, "props").and.returnValue({});
      expect(component.inputType).toEqual('text');
    });
  });
});
