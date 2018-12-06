import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingListItemComponent} from './drawing-list-item.component';
import { Component, Input } from '@angular/core';
import { DrawingListModel } from '../drawing-list/drawing-list.model';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { FormsModule } from '@angular/forms';
import * as dialog from 'devextreme/ui/dialog';

// tslint:disable-next-line:component-selector
@Component({ selector: 'dx-text-box', template: '' })
class DxTextBoxStubComponent {
  @Input() value;
}


describe('DrawingListItemComponent', () => {
  let component: DrawingListItemComponent;
  let fixture: ComponentFixture<DrawingListItemComponent>;
  let drawingsFacadeStub: DrawingsFacade;


  beforeEach(async(() => {

    drawingsFacadeStub = <any>{
      deleteDrawing(drawingId: string) { },
      editDrawingName: () => {}
    };

    TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [
        DrawingListItemComponent,
        DxTextBoxStubComponent
      ],
      providers: [
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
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

  describe('Preview drawing', () => { 
    it('should emit the drawing model on the preview event when the drawing thumbnail has been selected', () => {
      
      component.drawing = <any>{ name: 'drawing-name' };
    
      component.thumbnailSelected();
      component.previewDrawing.subscribe((model: DrawingListModel) => {
        expect(model.name).toEqual('drawing-name');
      });

      fixture.detectChanges();
    });

  });

  describe('Delete drawing', () => {

    it('should emit the deleteDrawing event when the delete icon is clicked', () => {
      component.drawing = <any>{ id: 'drawing-id' };
      const deleteButton = fixture.nativeElement.querySelector("[data-test='drawing-delete-button']");          
    });

    it('should call deleteDrawing method in the component when the delete icon is clicked', () => {
      
      component.drawing = <any>{ id: 'drawing-id' };
      const deleteButton = fixture.nativeElement.querySelector("[data-test='drawing-delete-button']");
      const deleteDrawingSpy = spyOn(component, 'deleteDrawing').and.callFake(() => { });
      deleteButton.dispatchEvent(new Event('click'));
      fixture.detectChanges();

      expect(deleteDrawingSpy).toHaveBeenCalled();

    });

    it('should ask for confirmation before deleting a drawing',()=> {

      component.drawing = <any>{ id: 'drawing-id' };
      const confirmSpy = spyOn(dialog, 'confirm').and.callFake(() => { });
      component.deleteDrawing();

      expect(confirmSpy).toHaveBeenCalled();

      
    });

    it('should call deleteDrawing in the facade on confirmation that a drawing should be deleted', () => {

      component.drawing = <any>{ id: 'drawing-id' };
      spyOn(dialog, 'confirm').and.callFake(() => true);
      const drawingFacadeStub = TestBed.get(DrawingsFacade)
      const deleteDrawingSpy = spyOn(drawingFacadeStub, 'deleteDrawing').and.callFake(() => { });
      component.deleteDrawing();
      expect(deleteDrawingSpy).toHaveBeenCalled();      

    });

    it('should not call deleteDrawing if the user decides not to delete a drawing', () => {

      component.drawing = <any>{ id: 'drawing-id' };
      spyOn(dialog, 'confirm').and.callFake(() => false);
      const drawingFacadeStub = TestBed.get(DrawingsFacade)
      const deleteDrawingSpy = spyOn(drawingFacadeStub, 'deleteDrawing').and.callFake(() => { });
      component.deleteDrawing();
      expect(deleteDrawingSpy).toHaveBeenCalledTimes(0);

    });

    it('should call the deleteDrawing method in the facade when the delete drawing button is clicked', () => {

      component.drawing = <any>{ id: 'drawing-id' };

      const drawingFacadeStub = TestBed.get(DrawingsFacade)
      const deleteDrawingSpy = spyOn(drawingFacadeStub, 'deleteDrawing').and.callFake(() => { });

      component.deleteDrawing();
      expect(deleteDrawingSpy).toHaveBeenCalledWith('drawing-id');
    });    

  });

  describe("Edit drawing name", () => {
    it('should display the drawing name in a span when not in edit mode', () => {
      component.drawing = <DrawingListModel>{ isEditing: false, index: 1, name: 'drawing name' };
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector("[data-test='drawing-name']").innerHTML.trim()).toBe('drawing name');
    });

    it('should display drawing name in an edit box when in edit mode', async () => {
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

    it('should NOT emit a nameEdit event if name changes are only white space', () => {
      const facadeStub = TestBed.get(DrawingsFacade)
      const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');

      component.drawing = <DrawingListModel>{ id: 'drawing-1', name: 'drawing name' };
      
      component.beginEdit();
      component.drawing.name = 'drawing name    ';

      component.acceptEdit();

      expect(editDrawingSpy).not.toHaveBeenCalled();
    });
  });
});
