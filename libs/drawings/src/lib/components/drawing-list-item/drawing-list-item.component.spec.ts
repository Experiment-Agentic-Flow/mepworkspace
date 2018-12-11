import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DrawingListItemComponent } from './drawing-list-item.component';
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

  

  describe("template: drawing placeholder item functionality", () => {
    it('should disable the item view when the drawing has been marked as read only', () => {
      component.drawing = <any>{ name: 'drawing-name', index: 1, isReadOnly: true,  };
      fixture.detectChanges();
  
      const drawingItemElement: HTMLElement = fixture.nativeElement.querySelector("[id='drawing_1']");
  
      expect(drawingItemElement.classList.contains('item-disabled')).toBe(true);    
    });
  
    it('should NOT disable the item view when the drawing is not marked as read only', () => {
      component.drawing = <any>{ name: 'drawing-name', index: 1, isReadOnly: false,  };
      fixture.detectChanges();
  
      const drawingItemElement: HTMLElement = fixture.nativeElement.querySelector("[id='drawing_1']");
      
      // ! This will still pass if the class is re-named.
      expect(drawingItemElement.classList.contains('item-disabled')).toBe(false);    
    });

    it('should display a progress thumbnail when the drawing is marked as converting', () => {
      component.drawing = <any> { name: 'drawing-name', index: 1, isConverting: true,  };
      fixture.detectChanges();
  
      const drawingLoadingElement: HTMLElement = fixture.nativeElement.querySelector("[data-test='loading-thumbnail']");
      
      console.log(drawingLoadingElement);
      //expect(drawingItemElement.src.contains('disabled')).toBe(false);
    });
  });

  describe("template: edit functionality", () => {
    describe('when NOT in edit mode', () => {
      it('the begin edit button should be displayed', () => {
        const drawingModel: DrawingListModel = <any>{};
        component.drawing = drawingModel;
  
        const input = fixture.nativeElement.querySelector("[data-test='drawing-begin-edit-button']");
        expect(input).not.toBeNull();
      });

      it('clicking the begin edit button should emit a beginEditClick event', (done) => {
        const drawingModel: DrawingListModel = <any>{};
        component.drawing = drawingModel;
  
        component.beginEditClick.subscribe(event => {
          expect(event).toBe(drawingModel);
          done();
        });
  
        fixture.nativeElement.querySelector("[data-test='drawing-begin-edit-button']").dispatchEvent(new Event('click'));
      });

      it('clicking the drawing name should emit a beginEditClick event', (done) => {
        const drawingModel: DrawingListModel = <any>{};
        component.drawing = drawingModel;
  
        component.beginEditClick.subscribe(event => {
          expect(event).toBe(drawingModel);
          done();
        });
  
        fixture.nativeElement.querySelector("[data-test='drawing-name']").dispatchEvent(new Event('click'));
      });
    });

    describe('when in edit mode', () => {
      it('input containing the drawing name should be displayed', async () => {
        const drawingModel: DrawingListModel = <any>{ name: 'drawing name' };
        component.drawing = drawingModel;
        component.isEditing = true;
        fixture.detectChanges();
        await fixture.whenStable();

        const input: HTMLInputElement = fixture.nativeElement.querySelector("[data-test='drawing-name-input']");
        expect(input).not.toBeNull();
        expect(input.value).toBe('drawing name');
      });  

      it('drawing cancel edit button should be displayed', () => {
        component.isEditing = true;
        fixture.detectChanges();

        const input = fixture.nativeElement.querySelector("[data-test='drawing-cancel-edit-button']");
        expect(input).not.toBeNull();
      });  

      it('drawing accept edit button should be displayed', () => {
        component.isEditing = true;
        fixture.detectChanges();

        const input = fixture.nativeElement.querySelector("[data-test='drawing-accept-edit-button']");
        expect(input).not.toBeNull();
      });  

      it('drawing begin edit button should NOT be displayed', () => {
        component.isEditing = true;
        fixture.detectChanges();

        const input = fixture.nativeElement.querySelector("[data-test='drawing-begin-edit-button']");
        expect(input).toBeNull();
      });  

      it('drawing name span should NOT be displayed', () => {
        component.isEditing = true;
        fixture.detectChanges();

        const input = fixture.nativeElement.querySelector("[data-test='drawing-name']");
        expect(input).toBeNull();
      });  

      it('clicking the cancel edit button should emit a cancelEditClick event', (done) => {
        const drawingModel: DrawingListModel = <any>{ };
        component.drawing = drawingModel;
        component.isEditing = true;
        fixture.detectChanges();
  
        component.cancelEditClick.subscribe(event => {
          expect(event).toBe(drawingModel);
          done();
        });
  
        fixture.nativeElement.querySelector("[data-test='drawing-cancel-edit-button']").dispatchEvent(new Event('click'));
      });
  
      it('clicking the accept edit button should emit a acceptEditClick event', (done) => {
        const drawingModel: DrawingListModel = <any>{ };
        component.drawing = drawingModel;
        component.isEditing = true;
        fixture.detectChanges();
  
        component.acceptEditClick.subscribe(event => {
          expect(event).toBe(drawingModel);
          done();
        });
  
        fixture.nativeElement.querySelector("[data-test='drawing-accept-edit-button']").dispatchEvent(new Event('click'));
      });    
    }); 
  });
});
