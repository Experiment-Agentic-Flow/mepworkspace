import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Spy } from 'jasmine';
import { DrawingListItemComponent } from './drawing-list-item.component';
import { Component, Input } from '@angular/core';
import { DrawingListModel } from '../drawing-list/drawing-list.model';
import { DrawingsFacade } from '../../+state/drawings.facade';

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
      deleteDrawing(drawingId: string) { }
    };

    TestBed.configureTestingModule({
      declarations: [
        DrawingListItemComponent,
        DxTextBoxStubComponent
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

  it('should emit the drawing model on the preview event when the drawing thumbnail has been selected', () => {
    
    component.drawing = <any>{ name: 'drawing-name' };
    
    component.thumbnailSelected();
    component.previewDrawing.subscribe((model: DrawingListModel) => {
      expect(model.name).toEqual('drawing-name');
    });

    fixture.detectChanges();
  });

  it('should call the deleteDrawing method in the facade when the delete drawing button is clicked', () => {

    component.drawing = <any>{ id: 'drawing-id' };

    const facadeStub = TestBed.get(DrawingsFacade)
    const convertDrawingSpy:Spy = spyOn(facadeStub, 'deleteDrawing');

    component.deleteDrawing();
    expect(convertDrawingSpy).toHaveBeenCalledWith('drawing-id');
    
  });

});
