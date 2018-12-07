import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DrawingListComponent } from './drawing-list.component';
import { Input, Component, Directive, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { By } from '@angular/platform-browser';
import { DrawingListModel } from './drawing-list.model';
import * as dialog from 'devextreme/ui/dialog';
import { DrawingsFacade } from '../../+state/drawings.facade';

describe('DrawingListComponent', () => {


  @Component({
    // tslint:disable-next-line:component-selector
    selector: 'dx-list',
    template: ''
  })
  class DxListStubComponent {
    @Input() dataSource: any;
    @Input() allowItemReordering: boolean;
    @Input() allowItemDeleting: boolean;
    @Input() searchEnabled: boolean;
    @Input() searchExpr: string;
    @Input() focusStateEnabled: boolean;
    @Input() activeStateEnabled: boolean;
    @Input() hoverStateEnabled: boolean;
  }

  @Component({
    // tslint:disable-next-line:component-selector
    selector: 'dx-popup',
    template: '',
  })
  class DxPopupStubComponent {
    @Input() visible: any;
    @Input() showTitle: any;
    @Input() closeOnOutsideClick: any;
    @Input() title: any;
    @Input() dragEnabled: any;
    onHidden() { }
  }

  @Component({
    // tslint:disable-next-line:component-selector
    selector: 'dx-load-indicator',
    template: ''
  })
  class DxLoadIndicatorStubComponent {
    @Input() visible: any;
  }

  @Directive({
    // tslint:disable-next-line:directive-selector
    selector: '[dxTemplate]',
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  @Directive({
    // tslint:disable-next-line:directive-selector
    selector: 'mep-drawings-list-item',
  })
  class DrawingListItemStubDirective {
    @Input() drawing: DrawingListModel;
    @Output() previewDrawing = new EventEmitter<DrawingListModel>();
  }

  let fixture: ComponentFixture<DrawingListComponent>;
  let subject: DrawingListComponent;
  let drawingsFacadeStub: DrawingsFacade;

  beforeEach(async(() => {
    
    drawingsFacadeStub = <any>{
      deleteDrawing(drawingId: string) { },
      editDrawingName: () => {}
    };
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, CommonModule],
      declarations: [
        DrawingListComponent,
        DrawingListItemStubDirective,
        DxListStubComponent,
        DxTemplateStubDirective,
        DxPopupStubComponent,
        DxLoadIndicatorStubComponent
      ],
      providers: [
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingListComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should bind the grid data source to a list of drawing view models when the drawings input property is set', () => {
    // Arrange
    const dxListStub = fixture.debugElement
      .queryAll(By.directive(DxListStubComponent))
      .map(e => e.injector.get(DxListStubComponent))[0];

    // Act
    subject.drawings = <any>[{}]
    fixture.detectChanges();

    // Assert
    expect(dxListStub.dataSource).toBeDefined();
    expect(dxListStub.dataSource[0]).toEqual(jasmine.any(DrawingListModel));
  });

  it('should display a popup that shows the full image of a drawing when the drawing thumbnail is clicked ', () => {

    // Arrange
    const drawingModel = <any>{ imagePath: 'drawing-img-path'};

    // Act
    subject.onPreviewDrawing(drawingModel);
    fixture.detectChanges();

    // Assert
    const dxPopupStub = fixture.debugElement
      .queryAll(By.directive(DxPopupStubComponent))
      .map(e => e.injector.get(DxPopupStubComponent))[0];

    expect(dxPopupStub.visible).toBeTruthy();
    expect(subject.currentDrawing.imagePath).toEqual('drawing-img-path');
  });

  it('should display the title of the drawing on the drawing popup', () => {

    // Arrange
    const drawingModel = <any>{ imagePath: 'drawing-img-path', name: 'drawing-name' };

    // Act
    subject.onPreviewDrawing(drawingModel);
    fixture.detectChanges();

    // Assert
    const dxPopupStub: DxPopupStubComponent = fixture.debugElement
      .queryAll(By.directive(DxPopupStubComponent))
      .map(e => e.injector.get(DxPopupStubComponent))[0];

    expect(dxPopupStub.title).toEqual('drawing-name');
  });

  it('should display a busy indicator while drawing image is loading', () => {

    // Arrange
    const drawingModel = <any>{ imagePath: 'drawing-img-path'} ;

    // Act
    subject.onPreviewDrawing(drawingModel);
    fixture.detectChanges();

    // Assert
    expect(subject.hasImageLoaded).toBeFalsy();
  });

  it('should hide the busy indicator when the drawing image has loaded', () => {
    // Arrange
    const itemClickEventData =  <any>{ imagePath: 'drawing-img-path'};

    // Act
    //subject.itemSelected(itemClickEventData);
    subject.imageLoad();
    fixture.detectChanges();

    // Assert
    expect(subject.hasImageLoaded).toBeTruthy();
  });

  describe('delete drawing', () => {

    it('should ask for confirmation before deleting a drawing',()=> {
      const confirmSpy = spyOn(dialog, 'confirm').and.returnValue(Promise.resolve(false));
      subject.onDeleteDrawing('drawing-id');
      expect(confirmSpy).toHaveBeenCalled();
  
    });

    it('should call deleteDrawing with the correct id in the facade on confirmation that a drawing should be deleted', () => {
      spyOn(dialog, 'confirm').and.returnValue(Promise.resolve(true));
      const drawingsFacade = TestBed.get(DrawingsFacade)

      spyOn(drawingsFacade, 'deleteDrawing').and.callFake((drawingId) => expect(drawingId === 'drawing-id'));
      
      subject.onDeleteDrawing('drawing-id');

    });

    it('should not call deleteDrawing if the user decides not to delete a drawing', () => {

      spyOn(dialog, 'confirm').and.returnValue(Promise.resolve(false));
      const drawingFacadeStub = TestBed.get(DrawingsFacade)
      spyOn(drawingFacadeStub, 'deleteDrawing').and.callFake(() => {expect(1).toEqual(2) }); // expect will only evaluated and test will fail if deleteDrawing is called
      subject.onDeleteDrawing('drawing-id');

    });
  });
});
