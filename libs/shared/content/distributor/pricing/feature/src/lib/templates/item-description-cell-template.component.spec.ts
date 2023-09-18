import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ItemDescriptionCellTemplateComponent } from './item-description-cell-template.component';

describe('ItemDescriptionCellTemplate', () => {
  let fixture: ComponentFixture<ItemDescriptionCellTemplateComponent>;
  let component: ItemDescriptionCellTemplateComponent;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ItemDescriptionCellTemplateComponent],
    }).compileComponents();
    
    fixture = TestBed.createComponent(ItemDescriptionCellTemplateComponent);
    component = fixture.componentInstance;
  }));

    it('onMouseEnter', () => {
      component.onMouseEnter();
      expect(component.isDialogVisible).toBeTruthy();
    });
    it('onMouseLeave', () => {

      component.onMouseLeave();
      expect(component.isDialogVisible).toBeFalsy();
    });

});
