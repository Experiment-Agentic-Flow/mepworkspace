import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DrawingListItemComponent, NameEditedEvent } from './drawing-list-item.component';
import { DrawingListModel } from '../drawing-list/drawing-list.model';
import { FormsModule } from '@angular/forms';

describe('DrawingListItemComponent', () => {
  let component: DrawingListItemComponent;
  let fixture: ComponentFixture<DrawingListItemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [
        DrawingListItemComponent
      ]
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

      expect(fixture.nativeElement.querySelector('#drawing-name_1 span').innerHTML.trim()).toBe('drawing name');
    });

    it('should display drawing name in edit box if not editing', async () => {
      component.drawing = <DrawingListModel>{ isEditing: true, index: 1, name: 'drawing name' };
      fixture.detectChanges();

      await fixture.whenStable();

      expect(fixture.nativeElement.querySelector('input').value).toBe('drawing name');
    });

    it('should display edit and delete buttons when not in edit mode', () => {
      component.drawing = <DrawingListModel>{ isEditing: false, index: 1, name: 'drawing name' };
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.fa-pencil-alt')).not.toBeNull();
      expect(fixture.nativeElement.querySelector('.fa-trash')).not.toBeNull();
    });

    it('should display ok, cancel and delete buttons when in edit mode', () => {
      component.drawing = <DrawingListModel>{ isEditing: true, index: 1, name: 'drawing name' };
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.fa-check')).not.toBeNull();
      expect(fixture.nativeElement.querySelector('.fa-times')).not.toBeNull();
      expect(fixture.nativeElement.querySelector('.fa-trash')).not.toBeNull();
    });

    it('should display ok, cancel and delete buttons when in edit mode', () => {
      component.drawing = <DrawingListModel>{ isEditing: true, index: 1, name: 'drawing name' };
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.fa-check')).not.toBeNull();
      expect(fixture.nativeElement.querySelector('.fa-times')).not.toBeNull();
      expect(fixture.nativeElement.querySelector('.fa-trash')).not.toBeNull();
    });

    it('clicking edit icon should set isEditing = true', () => {
      component.drawing = <DrawingListModel>{ isEditing: false, index: 1, name: 'drawing name' };
      
      fixture.nativeElement.querySelector('.fa-pencil-alt').dispatchEvent(new Event('click'));
      fixture.detectChanges();

      expect(component.drawing.isEditing).toBe(true);
    });

    it('clicking tick icon should set isEditing = false', () => {
      component.drawing = <DrawingListModel>{ isEditing: true, index: 1, name: 'drawing name' };
      fixture.detectChanges();
      
      fixture.nativeElement.querySelector('.fa-check').dispatchEvent(new Event('click'));
      fixture.detectChanges();

      expect(component.drawing.isEditing).toBe(false);
    });

    it('clicking cross icon should set isEditing = false', () => {
      component.drawing = <DrawingListModel>{ isEditing: true, index: 1, name: 'drawing name' };
      fixture.detectChanges();
      
      fixture.nativeElement.querySelector('.fa-times').dispatchEvent(new Event('click'));
      fixture.detectChanges();

      expect(component.drawing.isEditing).toBe(false);
    });

    it('clicking cross icon should revert drawing name changes', () => {
      component.drawing = <DrawingListModel>{ name: 'drawing name' };
      
      component.beginEdit();
      component.drawing.name = 'new name';
      fixture.detectChanges();

      fixture.nativeElement.querySelector('.fa-times').dispatchEvent(new Event('click'));

      expect(component.drawing.name).toBe('drawing name');
    });

    it('clicking tick icon should emit an nameEdit event', () => {
      component.drawing = <DrawingListModel>{ id: 'drawing-1', name: 'drawing name' };
      
      component.beginEdit();
      component.drawing.name = 'new name';
      fixture.detectChanges();

      component.nameEdited.subscribe(event => expect(event).toEqual(new NameEditedEvent('drawing-1', 'new name', 'drawing name')));

      fixture.nativeElement.querySelector('.fa-check').dispatchEvent(new Event('click'));
    });

    it('hitting escape when in edit mode should set isEditing = false', () => {
      component.drawing = <DrawingListModel>{ isEditing: true, index: 1, name: 'drawing name' };
      fixture.detectChanges();
      
      fixture.nativeElement.querySelector('input').dispatchEvent(new KeyboardEvent('keyup', { key: 'Escape' }));
      fixture.detectChanges();

      expect(component.drawing.isEditing).toBe(false);
    });

    it('hitting escape when in edit mode should revert drawing name changes', () => {
      component.drawing = <DrawingListModel>{ name: 'drawing name' };
      
      component.beginEdit();
      component.drawing.name = 'new name';
      fixture.detectChanges();

      fixture.nativeElement.querySelector('input').dispatchEvent(new KeyboardEvent('keyup', { key: 'Escape' }));
      fixture.detectChanges();

      expect(component.drawing.name).toBe('drawing name');
    });

    it('hitting enter when in edit mode should set isEditing = false', () => {
      component.drawing = <DrawingListModel>{ isEditing: true, index: 1, name: 'drawing name' };
      fixture.detectChanges();
      
      fixture.nativeElement.querySelector('input').dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter' }));
      fixture.detectChanges();

      expect(component.drawing.isEditing).toBe(false);
    });

    it('hitting enter when in edit mode should emit a nameEdit event', () => {
      component.drawing = <DrawingListModel>{ id: 'drawing-1', name: 'drawing name' };
      
      component.beginEdit();
      component.drawing.name = 'new name';
      fixture.detectChanges();

      component.nameEdited.subscribe(event => expect(event).toEqual(new NameEditedEvent('drawing-1', 'new name', 'drawing name')));

      fixture.nativeElement.querySelector('input').dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter' }));
    });

    it('should NOT emit a nameEdit event if the value has not changed', () => {
      component.drawing = <DrawingListModel>{ id: 'drawing-1', name: 'drawing name' };
      
      component.beginEdit();
      component.drawing.name = 'drawing name';

      component.nameEdited.subscribe(event => fail('A \'nameEdited\' event should not have been emitted.'));

      component.acceptEdit();
    });
  });
});
