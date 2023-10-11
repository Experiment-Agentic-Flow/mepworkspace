import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ItemDescriptionCellTemplateComponent } from './item-description-cell-template.component';

describe('ItemDescriptionCellTemplate', () => {
  let fixture: ComponentFixture<ItemDescriptionCellTemplateComponent>;
  let component: ItemDescriptionCellTemplateComponent;

  const cellMock = {
    data: {
      isAlternate: true,
      dialogVisible: false
    }
  }

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ItemDescriptionCellTemplateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ItemDescriptionCellTemplateComponent);
    component = fixture.componentInstance;
  }));

    it('onMouseEnter', () => {
      component.onMouseEnter(cellMock);
      expect(cellMock.data.dialogVisible).toBeTruthy();
    });

    it('onMouseLeave', () => {
      component.onMouseLeave(cellMock);
      expect(cellMock.data.dialogVisible).toBeFalsy();
    });
});
