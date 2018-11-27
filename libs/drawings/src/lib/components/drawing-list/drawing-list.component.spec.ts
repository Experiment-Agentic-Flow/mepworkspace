import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DrawingListComponent } from './drawing-list.component';
import { Input, Component, Directive, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { By } from '@angular/platform-browser';
import { DrawingListModel } from './drawing-list.model';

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

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, CommonModule],
      declarations: [
        DrawingListComponent,
        DrawingListItemStubDirective,
        DxListStubComponent,
        DxTemplateStubDirective,
        DxPopupStubComponent,
        DxLoadIndicatorStubComponent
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

  describe('editItem', () => {
    // it('should set isEditing to true when edit button is clicked ', () => {
    //   // Arrange
    //   const model = { isEditing: false };

    //   // Act
    //   subject.editItem(model);

    //   // Assert
    //   expect(model.isEditing).toBe(true);
    // });
  });

  describe('saveEditedItem', () => {
    // it('should set isEdited to true when edit button is clicked ', () => {
    //   // Arrange
    //   subject.drawingListModels = <DrawingListModel[]>[{
    //     isEditing: false
    //   }];
    //   subject.drawingListModels


    //   // Act
    //   subject.itemSelected(itemClickEventData);
    //   subject.imageLoad();
    //   fixture.detectChanges();

    //   // Assert
    //   expect(subject.hasImageLoaded).toBeTruthy();
    // });
  });

  describe('cancelEditedItem', () => {
    // it('should set isEdited to true when edit button is clicked ', () => {
    //   // Arrange
    //   subject.drawingListModels = <DrawingListModel[]>[{
    //     isEditing: false
    //   }];
    //   subject.drawingListModels


    //   // Act
    //   subject.itemSelected(itemClickEventData);
    //   subject.imageLoad();
    //   fixture.detectChanges();

    //   // Assert
    //   expect(subject.hasImageLoaded).toBeTruthy();
    // });
  });
});
