import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DrawingListItemComponent, NameEditedEvent } from './drawing-list-item.component';
import { DrawingListModel } from '../drawing-list/drawing-list.model';
import { FormsModule } from '@angular/forms';
import { DrawingsFacade } from '../../+state/drawings.facade';

describe('DrawingListItemComponent', () => {
  let component: DrawingListItemComponent;
  let fixture: ComponentFixture<DrawingListItemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [DrawingListItemComponent],
      providers: [{ provide: DrawingsFacade,  useValue: {
        editDrawingName: () => {}
      }}]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingListItemComponent);
    component = fixture.componentInstance;
    component.drawing = <DrawingListModel>{};
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit the drawing model on the preview event when the drawing thumbnail has been selected', () => {
      
    component.drawing = <any>{ name: 'drawing-name' };
    
    component.thumbnailSelected();
    component.previewDrawing.subscribe((model: DrawingListModel) => {
      expect(model.name).toEqual('drawing-name');
    });

    fixture.detectChanges();
  });

  describe("template edit functionality", () => {
    it('should display drawing name in span if not editing', () => {
      component.drawing = <DrawingListModel>{ isEditing: false, index: 1, name: 'drawing name' };
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector("[data-test='drawing-name']").innerHTML.trim()).toBe('drawing name');
    });

    it('should display drawing name in edit box if editing', async () => {
      component.drawing = <DrawingListModel>{ isEditing: true, index: 1, name: 'drawing name' };
      fixture.detectChanges();

      await fixture.whenStable();

      expect(fixture.nativeElement.querySelector('input').value).toBe('drawing name');
    });

    it('should display edit and delete buttons when not in edit mode', () => {
      component.drawing = <DrawingListModel>{ isEditing: false, index: 1, name: 'drawing name' };
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector("[data-test='drawing-begin-edit-button']")).not.toBeNull();
      expect(fixture.nativeElement.querySelector("[data-test='drawing-delete-button']")).not.toBeNull();
    });

    it('should display ok, cancel and delete buttons when in edit mode', () => {
      component.drawing = <DrawingListModel>{ isEditing: true, index: 1, name: 'drawing name' };
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector("[data-test='drawing-accept-edit-button']")).not.toBeNull();
      expect(fixture.nativeElement.querySelector("[data-test='drawing-cancel-edit-button']")).not.toBeNull();
      expect(fixture.nativeElement.querySelector("[data-test='drawing-delete-button']")).not.toBeNull();
    });

    it('should display ok, cancel and delete buttons when in edit mode', () => {
      component.drawing = <DrawingListModel>{ isEditing: true, index: 1, name: 'drawing name' };
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector("[data-test='drawing-accept-edit-button']")).not.toBeNull();
      expect(fixture.nativeElement.querySelector("[data-test='drawing-cancel-edit-button']")).not.toBeNull();
      expect(fixture.nativeElement.querySelector("[data-test='drawing-delete-button']")).not.toBeNull();
    });

    it('clicking edit icon should set isEditing = true', () => {
      component.drawing = <DrawingListModel>{ isEditing: false, index: 1, name: 'drawing name' };
      
      fixture.nativeElement.querySelector("[data-test='drawing-begin-edit-button']").dispatchEvent(new Event('click'));
      fixture.detectChanges();

      expect(component.drawing.isEditing).toBe(true);
    });

    it('clicking tick icon should set isEditing = false', () => {
      component.drawing = <DrawingListModel>{ isEditing: true, index: 1, name: 'drawing name' };
      fixture.detectChanges();
      
      fixture.nativeElement.querySelector("[data-test='drawing-cancel-edit-button']").dispatchEvent(new Event('click'));
      fixture.detectChanges();

      expect(component.drawing.isEditing).toBe(false);
    });

    it('clicking cross icon should set isEditing = false', () => {
      component.drawing = <DrawingListModel>{ isEditing: true, index: 1, name: 'drawing name' };
      fixture.detectChanges();
      
      fixture.nativeElement.querySelector("[data-test='drawing-cancel-edit-button']").dispatchEvent(new Event('click'));
      fixture.detectChanges();

      expect(component.drawing.isEditing).toBe(false);
    });

    it('clicking cross icon should revert drawing name changes', () => {
      component.drawing = <DrawingListModel>{ name: 'drawing name' };
      
      component.beginEdit();
      component.drawing.name = 'new name';
      fixture.detectChanges();

      fixture.nativeElement.querySelector("[data-test='drawing-cancel-edit-button']").dispatchEvent(new Event('click'));

      expect(component.drawing.name).toBe('drawing name');
    });

    it('clicking tick icon should call editDrawingName on the facade', async () => {
      const facadeStub = TestBed.get(DrawingsFacade)
      const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');

      component.drawing = <DrawingListModel>{ id: 'drawing-1', name: 'drawing name' };
      
      component.beginEdit();
      component.drawing.name = 'new name';
      fixture.detectChanges();

      fixture.nativeElement.querySelector("[data-test='drawing-accept-edit-button']").dispatchEvent(new Event('click'));

      expect(editDrawingSpy).toHaveBeenCalledWith('drawing-1', 'new name', 'drawing name')
    });

    it('hitting escape when in edit mode should set isEditing = false', () => {
      component.drawing = <DrawingListModel>{ isEditing: true, index: 1, name: 'drawing name' };
      component.handleKeyup('Escape');

      expect(component.drawing.isEditing).toBe(false);
    });

    it('hitting escape when in edit mode should revert drawing name changes', () => {
      component.drawing = <DrawingListModel>{ name: 'drawing name' };
      
      component.beginEdit();
      component.drawing.name = 'new name';
      component.handleKeyup('Escape');

      expect(component.drawing.name).toBe('drawing name');
    });

    it('hitting enter when in edit mode should set isEditing = false', () => {
      component.drawing = <DrawingListModel>{ isEditing: true, index: 1, name: 'drawing name' };
      component.handleKeyup('Enter');

      expect(component.drawing.isEditing).toBe(false);
    });

    it('hitting enter when in edit mode should call editDrawingName on the facade', () => {
      const facadeStub = TestBed.get(DrawingsFacade)
      const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');

      component.drawing = <DrawingListModel>{ id: 'drawing-1', name: 'drawing name' };
      
      component.beginEdit();
      component.drawing.name = 'new name';

      component.handleKeyup('Enter');

      expect(editDrawingSpy).toHaveBeenCalledWith('drawing-1', 'new name', 'drawing name')
    });

    it('should NOT call editDrawingName on the facade if the value has not changed', () => {
      const facadeStub = TestBed.get(DrawingsFacade)
      const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');

      component.drawing = <DrawingListModel>{ id: 'drawing-1', name: 'drawing name' };
      
      component.beginEdit();
      component.drawing.name = 'drawing name';

      component.acceptEdit();

      expect(editDrawingSpy).not.toHaveBeenCalled();
    });
  });
});
