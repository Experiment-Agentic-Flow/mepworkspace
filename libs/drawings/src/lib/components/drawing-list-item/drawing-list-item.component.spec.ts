import { async, ComponentFixture, TestBed, tick, fakeAsync } from '@angular/core/testing';
import { DrawingListItemComponent} from './drawing-list-item.component';
import { Component, Input, Directive, forwardRef } from '@angular/core';
import { DrawingListModel } from '../drawing-list/drawing-list.model';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { FormsModule, NG_ASYNC_VALIDATORS, AbstractControl } from '@angular/forms';
import * as dialog from 'devextreme/ui/dialog';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { By } from '@angular/platform-browser';
import { UniqueDrawingNameValidatorDirective } from './unique-drawing-name.directive';
import { of } from 'rxjs';

@Directive({
  // tslint:disable-next-line:directive-selector
  selector: '[uniqueDrawingName]',
  providers: [
    {
      provide: NG_ASYNC_VALIDATORS,
      useExisting: forwardRef(() => UniqueDrawingNameValidatorStubDirective),
      multi: true
    }
  ]
})
class UniqueDrawingNameValidatorStubDirective {
// tslint:disable-next-line: no-input-rename
  @Input('uniqueDrawingName') originalName;
  validate = (control: AbstractControl) => control.value === 'NON-UNIQUE-NAME' ? of({ uniqueName: true }) : of(null);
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
      imports: [FormsModule, DevextremeTestDoublesModule],
      declarations: [
        DrawingListItemComponent,
        UniqueDrawingNameValidatorStubDirective
      ],
      providers: [
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub }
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

  it('should add a drawing id to the root element', () => {
    component.drawing = <any>{ };
    component.index = 23;
    fixture.detectChanges();

    const rootElement: HTMLElement = fixture.nativeElement.firstChild;

    expect(rootElement.attributes.getNamedItem('id').value).toBe('drawing_23');
  });

  describe('Preview drawing', () => { 
    it('should emit the drawing model on the preview event when the drawing thumbnail has been selected', () => {
      
      component.drawing = <any>{ name: 'drawing-name' };
    
      const thumbnail = fixture.nativeElement.querySelector("[data-test='preview-container']");
      thumbnail.dispatchEvent(new Event('click'));
      component.previewDrawing.subscribe((model: DrawingListModel) => {
        expect(model.name).toEqual('drawing-name');
      });

      fixture.detectChanges();
    });

  });

  describe('Delete drawing', () => {

    it('should emit deleteDrawing when the delete icon is clicked', () => {

      component.drawing = <any>{ id: 'drawing-id' };
      const deleteButton = fixture.nativeElement.querySelector("[data-test='drawing-delete-button']");
      component.deleteDrawing.subscribe(drawingId => {
        expect(drawingId).toEqual(component.drawing.id);
        fixture.detectChanges();
        deleteButton.dispatchEvent(new Event('click'));

      });
    });
  });

  describe("template: drawing placeholder item functionality", () => {
    it('should display a loading spinner when the drawing is marked as converting', () => {
      component.drawing = <any> { name: 'drawing-name', index: 1, isConverting: true,  };
      fixture.detectChanges();
  
      const loadingElement: HTMLElement = fixture.nativeElement.querySelector("[data-test='drawing-converting-indicator']");
      
      expect(loadingElement).not.toBeNull();
    });
  });

  describe("template: edit functionality", () => {
    describe('when NOT in edit mode', () => {
      it('the begin edit button should be displayed', () => {
        const drawingModel: DrawingListModel = <any>{createdDate:'01/01/2019'};
        component.drawing = drawingModel;
        
        fixture.detectChanges();
        const input = fixture.nativeElement.querySelector("[data-test='drawing-begin-edit-button']");
        expect(input).not.toBeNull();
      });

      it('clicking the begin edit button should emit a beginEdit event', (done) => {
        const drawingModel: DrawingListModel = <any>{createdDate:'01/01/2019'};
        component.drawing = drawingModel;
  
        fixture.detectChanges();
        component.beginEdit.subscribe(event => {
          expect(event).toBe(drawingModel);
          done();
        });
  
        fixture.nativeElement.querySelector("[data-test='drawing-begin-edit-button']").dispatchEvent(new Event('click'));
      });

      it('clicking the drawing name should emit a beginEdit event', (done) => {
        const drawingModel: DrawingListModel = <any>{};
        component.drawing = drawingModel;
  
        component.beginEdit.subscribe(event => {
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

      it('name input should have a data-save attr set to false', () => {
        component.isEditing = true;
        fixture.detectChanges();

        const input = fixture.nativeElement.querySelector("[data-test='drawing-name-input']");
        expect(input.attributes.getNamedItem('data-save').value).toBe('false');
      }); 

      it('drawing name span should NOT be displayed', () => {
        component.isEditing = true;
        fixture.detectChanges();

        const input = fixture.nativeElement.querySelector("[data-test='drawing-name']");
        expect(input).toBeNull();
      });
    }); 
  });
  
  it('should produce a validation error if the drawing name is not entered', async() => {
    component.isEditing = true;
    component.drawing = <DrawingListModel>{ name: 'drawing' };
    fixture.detectChanges();
    await fixture.whenStable();

    const nameInput: HTMLInputElement = fixture.nativeElement.querySelector("[data-test='drawing-name-input']");
    nameInput.value = '';
    nameInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const requiredError = fixture.nativeElement.querySelector("[data-test='name-required-error']");
    expect(requiredError).toBeTruthy()

  });

  it('should emit an accept edit event when the accept edit icon is clicked', async() => {
    component.isEditing = true;
    component.drawing = <DrawingListModel>{ name: 'drawing' };
    fixture.detectChanges();
    await fixture.whenStable();
    
    component.acceptEdit.emit = jasmine.createSpy('emit');

    const acceptEdit: HTMLElement = fixture.nativeElement.querySelector("[data-test='accept-edit-tick']")
    acceptEdit.click();

    expect(component.acceptEdit.emit).toHaveBeenCalled();
  });

  it('should emit an accept edit event when the user presses enter whilst in edit mode', async() => {
    component.index = 1;
    component.isEditing = true;
    component.drawing = <DrawingListModel>{ name: 'drawing' };
    fixture.detectChanges();
    component.ngAfterViewInit();
    await fixture.whenStable();
    
    component.acceptEdit.emit = jasmine.createSpy('emit');

    const editor : HTMLElement = fixture.debugElement.query((de)=>de.nativeElement.id === "drawingEditor").nativeElement;
    editor.dispatchEvent(new KeyboardEvent("keyup", { key: "Enter" }));
    fixture.detectChanges();

    expect(component.acceptEdit.emit).toHaveBeenCalled();
  });

  it('should emit an accept edit event when focus is lost and a valid edit has been made', async() => {

    component.isEditing = true;
    component.drawing = <DrawingListModel>{ name: 'drawing' };
    fixture.detectChanges();
    component.ngAfterViewInit();
    await fixture.whenStable();
    component.acceptEdit.emit = jasmine.createSpy('emit');

    const nameInput: HTMLInputElement = fixture.nativeElement.querySelector("[data-test='drawing-name-input']");
    nameInput.value = 'Name Edit';
    nameInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const editor : HTMLElement = fixture.debugElement.query((de)=>de.nativeElement.id === "drawingEditor").nativeElement;
    editor.dispatchEvent(new FocusEvent("focusout"));
    fixture.detectChanges();

    expect(component.acceptEdit.emit).toHaveBeenCalled();
  });

  it('should emit cancel edit event when focus is lost and an invalid edit has been made', async() => {
    component.isEditing = true;
    component.drawing = <DrawingListModel>{ name: 'drawing' };
    fixture.detectChanges();
    component.ngAfterViewInit();
    await fixture.whenStable();
    
    component.cancelEdit.emit = jasmine.createSpy('emit');

    const nameInput: HTMLInputElement = fixture.nativeElement.querySelector("[data-test='drawing-name-input']");
    nameInput.value = '';
    nameInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const editor : HTMLElement = fixture.debugElement.query((de)=>de.nativeElement.id === "drawingEditor").nativeElement;
    editor.dispatchEvent(new FocusEvent("focusout"));
    fixture.detectChanges();

    expect(component.cancelEdit.emit).toHaveBeenCalled();
  });

  it('should emit a cancel edit event when the user presses escape whilst in edit mode', async() => {
    component.index = 1;
    component.isEditing = true;
    component.drawing = <DrawingListModel>{ name: 'drawing' };
    fixture.detectChanges();
    component.ngAfterViewInit();
    await fixture.whenStable();
    
    component.cancelEdit.emit = jasmine.createSpy('emit');

    const editor : HTMLElement = fixture.debugElement.query((de)=>de.nativeElement.id === "drawingEditor").nativeElement;
    editor.dispatchEvent(new KeyboardEvent("keyup", { key: "Escape" }));
    fixture.detectChanges();

    expect(component.cancelEdit.emit).toHaveBeenCalled();
  });

  it('should not emit any events when edit mode has ended', async() => {
    component.isEditing = true;
    component.drawing = <DrawingListModel>{ name: 'drawing' };
    fixture.detectChanges();
    component.ngAfterViewInit();
    await fixture.whenStable();
    
    component.acceptEdit.emit = jasmine.createSpy('emit');
    component.cancelEdit.emit = jasmine.createSpy('emit');

    component.isEditing = false;

    const editor : HTMLElement = fixture.debugElement.query((de)=>de.nativeElement.id === "drawingEditor").nativeElement;
    editor.dispatchEvent(new FocusEvent("focusout"));
    editor.dispatchEvent(new KeyboardEvent("keyup", { key: "Enter" }));
    editor.dispatchEvent(new KeyboardEvent("keyup", { key: "Escape" }));

    fixture.detectChanges();

    expect(component.cancelEdit.emit).not.toHaveBeenCalled();
    expect(component.acceptEdit.emit).not.toHaveBeenCalled();
  });

  it('should produce a validation error if the drawing name is not unique', fakeAsync(async() => {
    component.isEditing = true;
    component.drawing = <DrawingListModel>{ name: 'drawing' };
    fixture.detectChanges();
    await fixture.whenStable();

    const nameInput: HTMLInputElement = fixture.nativeElement.querySelector("[data-test='drawing-name-input']");
    nameInput.value = 'NON-UNIQUE-NAME';
    nameInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const uniqueError = fixture.nativeElement.querySelector("[data-test='name-unique-error']");
    expect(uniqueError).toBeTruthy();
  }));

  it('should validate that the drawing name is unique', fakeAsync(async() => {
    component.isEditing = true;
    component.drawing = <DrawingListModel>{ name: 'drawing' };
    fixture.detectChanges();
    await fixture.whenStable();

    const nameInput: HTMLInputElement = fixture.nativeElement.querySelector("[data-test='drawing-name-input']");
    nameInput.value = 'NON-UNIQUE-NAME';
    nameInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const uniqueError = fixture.nativeElement.querySelector("[data-test='name-unique-error']");
    expect(uniqueError).toBeTruthy();
  }));
});
