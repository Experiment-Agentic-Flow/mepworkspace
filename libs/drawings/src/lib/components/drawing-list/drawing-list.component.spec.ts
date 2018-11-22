import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DrawingListComponent } from './drawing-list.component';
import { Input, Component, Directive } from '@angular/core';
import { CommonModule } from '@angular/common';
import { By } from '@angular/platform-browser';
import { DrawingListModel } from './drawing-list.model';

describe('DrawingListComponent', () => {

  @Component({
    // tslint:disable-next-line:component-selector
    selector: 'dx-data-grid',
    template: ''
  })
  class DxGridStubComponent {
    @Input() dataSource: any;
    @Input() showBorders: boolean;
    @Input() hoverStateEnabled: boolean;
    onCellClick(data: any) { }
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

  @Component({
    // tslint:disable-next-line:component-selector
    selector: 'dxi-column',
    template: ''
  })
  class DxGridColumnStubComponent {
    @Input() dataField: any;
    @Input() cellTemplate: any;
    @Input() allowEditing: any;
    @Input() allowSorting: any;
    @Input() caption: any;
  }

  @Component({
    // tslint:disable-next-line:component-selector
    selector: 'dxo-editing',
    template: ''
  })
  class DxGridEditStubComponent {
    @Input() mode: any;
    @Input() allowUpdating: any;
    @Input() useIcons: any;
    @Input() form: any;
  }

  @Directive({
    // tslint:disable-next-line:directive-selector
    selector: '[dxTemplate]',
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  let fixture: ComponentFixture<DrawingListComponent>;
  let subject: DrawingListComponent;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, CommonModule],
      declarations: [
        DrawingListComponent,
        DxGridStubComponent,
        DxGridColumnStubComponent,
        DxGridEditStubComponent,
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
    const dxGridStub = fixture.debugElement
      .queryAll(By.directive(DxGridStubComponent))
      .map(e => e.injector.get(DxGridStubComponent))[0];

    // Act
    subject.drawings = <any>[{}]
    fixture.detectChanges();

    // Assert
    expect(dxGridStub.dataSource).toBeDefined();
    expect(dxGridStub.dataSource[0]).toEqual(jasmine.any(DrawingListModel));
  });

  it('should display a popup that shows the full image of a drawing when the drawing thumbnail has been clicked ', () => {

    // Arrange
    const dxGridStub = fixture.debugElement
      .queryAll(By.directive(DxGridStubComponent))
      .map(e => e.injector.get(DxGridStubComponent))[0];

    // Act
    const cellClickEventData = { column: { name: 'thumbnailPreview'}, data: <any>{ imagePath: 'drawing-img-path'} };
    subject.itemSelected(cellClickEventData);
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
    const dxGridStub = fixture.debugElement
      .queryAll(By.directive(DxGridStubComponent))
      .map(e => e.injector.get(DxGridStubComponent))[0];

    // Act
    const cellClickEventData = { column: { name: 'thumbnailPreview'}, data: <any>{ imagePath: 'drawing-img-path', name: 'drawing-name'} };
    subject.itemSelected(cellClickEventData);
    fixture.detectChanges();
    
    // Assert
    const dxPopupStub: DxPopupStubComponent = fixture.debugElement
      .queryAll(By.directive(DxPopupStubComponent))
      .map(e => e.injector.get(DxPopupStubComponent))[0];
    
    expect(dxPopupStub.title).toEqual('drawing-name');
  });

    
  it('should display a busy indicator while drawing image is loading', () => {

    // Arrange
    const dxGridStub = fixture.debugElement
      .queryAll(By.directive(DxGridStubComponent))
      .map(e => e.injector.get(DxGridStubComponent))[0];

    // Act
    const cellClickEventData = { column: { name: 'thumbnailPreview'}, data: <any>{ imagePath: 'drawing-img-path'} };
    subject.itemSelected(cellClickEventData);
    fixture.detectChanges();

    // Assert
    expect(subject.hasImageLoaded).toBeFalsy();
  });

  it('should hide the busy indicator when the drawing image has loaded', () => {

    // Arrange
    const dxGridStub = fixture.debugElement
      .queryAll(By.directive(DxGridStubComponent))
      .map(e => e.injector.get(DxGridStubComponent))[0];

    // Act
    const cellClickEventData = { column: { name: 'thumbnailPreview'}, data: <any>{ imagePath: 'drawing-img-path'} };
    subject.itemSelected(cellClickEventData);
    subject.imageLoad();
    fixture.detectChanges();

    // Assert
    expect(subject.hasImageLoaded).toBeTruthy();
  });
});
