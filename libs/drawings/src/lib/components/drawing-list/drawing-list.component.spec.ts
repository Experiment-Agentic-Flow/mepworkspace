import { async, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DrawingListComponent } from './drawing-list.component';
import { Input, Component, Directive, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { By } from '@angular/platform-browser';
import { DrawingListModel } from './drawing-list.model';
import * as dialog from 'devextreme/ui/dialog';
import { DrawingsFacade } from '../../+state/drawings.facade';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { Drawing } from '../../models/drawing-model';

describe('DrawingListComponent', () => {

  @Component({
    // tslint:disable-next-line:component-selector
    selector: 'dx-list',
    template: ''
  })
  class DxListStubComponent {
    @Input() dataSource: DataSource;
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
    @Input() isEditing: boolean;
    @Input() index: number;
    @Output() previewDrawing = new EventEmitter<DrawingListModel>();
    @Output() beginEditClick = new EventEmitter<DrawingListModel>();
    @Output() cancelEditClick = new EventEmitter<DrawingListModel>();
    @Output() acceptEditClick = new EventEmitter<DrawingListModel>();
  }

  let fixture: ComponentFixture<DrawingListComponent>;
  let subject: DrawingListComponent;
  let drawingsFacadeStub: DrawingsFacade;

  beforeEach(async(() => {

    drawingsFacadeStub = <any>{
      deleteDrawing(drawingId: string) { },
      editDrawingName: () => { }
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

  it('should display a popup that shows the full image of a drawing when the drawing thumbnail is clicked ', () => {

    // Arrange
    const drawingModel = <any>{ imagePath: 'drawing-img-path' };

    // Act
    subject.previewDrawing(drawingModel);
    fixture.detectChanges();

    // Assert
    const dxPopupStub = fixture.debugElement
      .queryAll(By.directive(DxPopupStubComponent))
      .map(e => e.injector.get(DxPopupStubComponent))[0];

    expect(dxPopupStub.visible).toBeTruthy();
    expect(subject.currentlyPreviewingDrawing.imagePath).toEqual('drawing-img-path');
  });

  it('should display the title of the drawing on the drawing popup', () => {

    // Arrange
    const drawingModel = <any>{ imagePath: 'drawing-img-path', name: 'drawing-name' };

    // Act
    subject.previewDrawing(drawingModel);
    fixture.detectChanges();

    // Assert
    const dxPopupStub: DxPopupStubComponent = fixture.debugElement
      .queryAll(By.directive(DxPopupStubComponent))
      .map(e => e.injector.get(DxPopupStubComponent))[0];

    expect(dxPopupStub.title).toEqual('drawing-name');
  });

  it('should display a busy indicator while drawing image is loading', () => {

    // Arrange
    const drawingModel = <any>{ imagePath: 'drawing-img-path' };

    // Act
    subject.previewDrawing(drawingModel);
    fixture.detectChanges();

    // Assert
    expect(subject.hasImageLoaded).toBeFalsy();
  });

  it('should hide the busy indicator when the drawing image has loaded', () => {
    // Arrange
    const itemClickEventData = <any>{ imagePath: 'drawing-img-path' };

    // Act
    //subject.itemSelected(itemClickEventData);
    subject.imageLoad();
    fixture.detectChanges();

    // Assert
    expect(subject.hasImageLoaded).toBeTruthy();
  });

  describe('drawings input property', () => {
    it('should setup the drawings data source that is sorted to display converting drawings first', () => {
      // Arrange
      const dxListStub = fixture.debugElement
        .queryAll(By.directive(DxListStubComponent))
        .map(e => e.injector.get(DxListStubComponent))[0];

      // Act
      subject.drawings = <any>[{ id: 'drawing-id', uploadedDate: '2018-01-01' }, { id: 'converting-drawing-id', uploadedDate: '' }]
      fixture.detectChanges();

      // Assert
      expect(dxListStub.dataSource).toBeDefined();
      expect(dxListStub.dataSource.loadOptions().sort[0]).toEqual({ getter: "isConverting", desc: false });
    });

    it('replaced drawing on pre-existing drawing view models', async () => {
      // Arrange
      const dxListStub = fixture.debugElement
        .queryAll(By.directive(DxListStubComponent))
        .map(e => e.injector.get(DxListStubComponent))[0];

      const drawingsBefore = <Drawing[]>[{ id: 'drawing-1', name: 'drawing-1' }, { id: 'drawing-2', name: 'drawing-2' }];
      const drawingsAfter = <Drawing[]>[{ id: 'drawing-1', name: 'drawing-1' }, { id: 'drawing-2', name: 'drawing-2' }];

      // Act
      subject.drawings = <any>drawingsBefore;
      const viewModelsBefore = await <Promise<DrawingListModel[]>>subject.drawingsDataSource.load();

      subject.drawings = <any>drawingsAfter;
      const viewModelsAfter = await <Promise<DrawingListModel[]>>subject.drawingsDataSource.load();

      // Assert
      expect(viewModelsAfter.find(vm => vm.drawing.name === 'drawing-1')).toBe(viewModelsBefore.find(vm => vm.drawing.name === 'drawing-1'));
      expect(viewModelsAfter.find(vm => vm.drawing.name === 'drawing-1').drawing).toBe(drawingsAfter[0]);

      expect(viewModelsAfter.find(vm => vm.drawing.name === 'drawing-2')).toBe(viewModelsBefore.find(vm => vm.drawing.name === 'drawing-2'));
      expect(viewModelsAfter.find(vm => vm.drawing.name === 'drawing-2').drawing).toBe(drawingsAfter[1]);
    });

    it('delete view models for drawings that no longer exist', async () => {
      // Arrange
      const dxListStub = fixture.debugElement
        .queryAll(By.directive(DxListStubComponent))
        .map(e => e.injector.get(DxListStubComponent))[0];

      const drawingsBefore = <Drawing[]>[{ id: 'drawing-1', name: 'drawing-1' }, { id: 'drawing-2', name: 'drawing-2' }];
      const drawingsAfter = <Drawing[]>[{ id: 'drawing-1', name: 'drawing-1' }];

      // Act
      subject.drawings = <any>drawingsBefore;
      const viewModelsBefore = await <Promise<DrawingListModel[]>>subject.drawingsDataSource.load();

      subject.drawings = <any>drawingsAfter;
      const viewModelsAfter = await <Promise<DrawingListModel[]>>subject.drawingsDataSource.load();

      // Assert
      expect(viewModelsAfter.length).toBe(1);
      expect(viewModelsAfter.find(vm => vm.drawing.name === 'drawing-1')).toBe(viewModelsBefore.find(vm => vm.drawing.name === 'drawing-1'));
      expect(viewModelsAfter.find(vm => vm.drawing.name === 'drawing-1').drawing).toBe(drawingsAfter[0]);
    });

    it('add view models for new drawings', async () => {
      // Arrange
      const dxListStub = fixture.debugElement
        .queryAll(By.directive(DxListStubComponent))
        .map(e => e.injector.get(DxListStubComponent))[0];

      const drawingsBefore = <Drawing[]>[{ id: 'drawing-1', name: 'drawing-1' }];
      const drawingsAfter = <Drawing[]>[{ id: 'drawing-1', name: 'drawing-1' }, { id: 'drawing-2', name: 'drawing-2' }];

      // Act
      subject.drawings = <any>drawingsBefore;
      const viewModelsBefore = await <Promise<DrawingListModel[]>>subject.drawingsDataSource.load();

      subject.drawings = <any>drawingsAfter;
      const viewModelsAfter = await <Promise<DrawingListModel[]>>subject.drawingsDataSource.load();

      // Assert
      expect(viewModelsAfter.length).toBe(2);
      expect(viewModelsAfter.find(vm => vm.drawing.name === 'drawing-1')).toBe(viewModelsBefore.find(vm => vm.drawing.name === 'drawing-1'));
      expect(viewModelsAfter.find(vm => vm.drawing.name === 'drawing-1').drawing).toBe(drawingsAfter[0]);

      expect(viewModelsAfter.find(vm => vm.drawing.name === 'drawing-2').drawing).toBe(drawingsAfter[1]);
    });
  });

  describe('delete drawing', () => {

    it('should ask for confirmation before deleting a drawing', () => {
      const confirmSpy = spyOn(dialog, 'confirm').and.returnValue(Promise.resolve(false));
      subject.deleteDrawing('drawing-id');
      expect(confirmSpy).toHaveBeenCalled();

    });

    it('should call deleteDrawing with the correct id in the facade on confirmation that a drawing should be deleted', () => {
      spyOn(dialog, 'confirm').and.returnValue(Promise.resolve(true));
      const drawingsFacade = TestBed.get(DrawingsFacade)

      spyOn(drawingsFacade, 'deleteDrawing').and.callFake((drawingId) => expect(drawingId === 'drawing-id'));

      subject.deleteDrawing('drawing-id');

    });

    it('should not call deleteDrawing if the user decides not to delete a drawing', () => {

      spyOn(dialog, 'confirm').and.returnValue(Promise.resolve(false));
      const drawingFacadeStub = TestBed.get(DrawingsFacade)
      spyOn(drawingFacadeStub, 'deleteDrawing').and.callFake(() => { expect(1).toEqual(2) }); // expect will only evaluated and test will fail if deleteDrawing is called
      subject.deleteDrawing('drawing-id');
    });
  });

  describe('isEditing', () => {
    it('should return true if the drawing argument has an id that matches the current drawing', () => {
      const drawing = <any>{ name: 'drawing-1', id: '1' };
      subject.beginEdit(drawing);

      expect(subject.isEditing(<any>{ name: 'drawing-1', id: '1' })).toBe(true);
    });

    it('should return false if the drawing argument does NOT match the current drawing', () => {
      const drawing = <any>{ name: 'drawing-1', id: '1' };
      subject.beginEdit(drawing);

      expect(subject.isEditing(<any>{ name: 'drawing-2', id: '2' })).toBe(false);
    });

    it('should return false if the current drawing is null', () => {
      subject.currentlyPreviewingDrawing = null;

      expect(subject.isEditing(<any>{})).toBe(false);
    });
  });

  describe('beginEdit', () => {
    it('should enter edit mode', () => {
      const drawing = <any>{};

      subject.beginEdit(drawing);

      expect(subject.isEditing(drawing)).toBe(true);
    });

    it('should revert any changes to the name of the current editingDrawing when changing the currently edited drawing', () => {
      const drawing: DrawingListModel = <any>{ name: 'original drawing name' };

      subject.beginEdit(drawing);

      drawing.name = 'new drawing name';

      subject.beginEdit(<any>{ name: 'other drawing' });

      expect(drawing.name).toBe('original drawing name');
    });
  });

  describe('cancelEdit', () => {
    it('should cancel edit mode', () => {
      const drawing = <any>{};

      subject.beginEdit(drawing);
      subject.cancelEdit(drawing);

      expect(subject.isEditing(drawing)).toBe(false);
    });

    it('should revert any changes to the drawing name when cancelling editing the current drawing', () => {
      const drawing = <any>{ name: 'original drawing name' };

      subject.beginEdit(drawing);
      drawing.name = 'drawing name';
      subject.cancelEdit(drawing);

      expect(drawing.name).toBe('original drawing name');
    });
  });

  describe('acceptEdit', () => {
    it('should cancel edit mode when a accepting a change to the current drawing', () => {
      const drawing = <any>{ name: 'drawing name' };

      subject.beginEdit(drawing);
      subject.acceptEdit(drawing);

      expect(subject.isEditing(drawing)).toBe(false);
    });

    it('should call editDrawingName on the facade', fakeAsync(() => {
      const facadeStub = TestBed.get(DrawingsFacade)
      const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');
      const drawing = <any>{ id: 'drawing-id', name: 'drawing name' };

      subject.beginEdit(drawing);
      drawing.name = 'new drawing name';
      subject.acceptEdit(drawing);
      tick(20);

      expect(editDrawingSpy).toHaveBeenCalledWith('drawing-id', 'new drawing name', 'drawing name');
    }));

    it('should NOT call editDrawingName on the facade if there are no changes', () => {
      const facadeStub = TestBed.get(DrawingsFacade)
      const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');
      const drawing = <any>{ id: 'drawing-id', name: 'drawing name' };

      subject.beginEdit(drawing);
      drawing.name = 'drawing name';
      subject.acceptEdit(drawing);

      expect(editDrawingSpy).not.toHaveBeenCalled();
    });

    it('should NOT call editDrawingName on the facade if there are no changes other than white space', () => {
      const facadeStub = TestBed.get(DrawingsFacade)
      const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');
      const drawing = <any>{ id: 'drawing-id', name: 'drawing name' };

      subject.beginEdit(drawing);
      drawing.name = 'drawing name     ';
      subject.acceptEdit(drawing);

      expect(editDrawingSpy).not.toHaveBeenCalled();
    });
  });

  describe('handleKeyup', () => {
    it('hitting escape when in edit mode should cancel edit mode', () => {
      const drawing = <DrawingListModel>{};
      subject.beginEdit(<any>{});
      subject.handleKeyup('Escape');

      expect(subject.isEditing(drawing)).toBe(false)
    });

    it('hitting escape when in edit mode should revert drawing name changes', () => {
      const drawing = <DrawingListModel>{ name: 'drawing name' };

      subject.beginEdit(drawing);
      drawing.name = 'new name';
      subject.handleKeyup('Escape');

      expect(drawing.name).toBe('drawing name');
    });

    it('hitting enter when in edit mode should cancel edit mode', () => {
      const drawing = <DrawingListModel>{ name: 'drawing name' };

      subject.beginEdit(drawing);
      subject.handleKeyup('Enter');

      expect(subject.isEditing(drawing)).toBe(false);
    });

    it('hitting enter when in edit mode should call editDrawingName on the facade', fakeAsync(() => {
      const facadeStub = TestBed.get(DrawingsFacade)
      const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');
      const drawing = <DrawingListModel>{ id: 'drawing-1', name: 'drawing name' };

      subject.beginEdit(drawing);
      drawing.name = 'new name';
      subject.handleKeyup('Enter');
      tick(20);

      expect(editDrawingSpy).toHaveBeenCalledWith('drawing-1', 'new name', 'drawing name')
    }));
  });

  describe('handleMouseup', () => {
    describe('no changes', () => {
      it('clicking on an item without a data-save attr should cancel the edit and not save changes', () => {
        const drawing = <DrawingListModel>{ name: 'name' };
        const facadeStub = TestBed.get(DrawingsFacade)
        const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');
  
        subject.beginEdit(drawing);
        subject.handleMouseup(null);
  
        expect(editDrawingSpy).not.toHaveBeenCalled();
        expect(subject.isEditing(drawing)).toBe(false)
      });

      it('clicking on an item with a data-save attribute set to true should cancel the edit and not save changes', () => {
        const drawing = <DrawingListModel>{ name: 'name' };
        const facadeStub = TestBed.get(DrawingsFacade)
        const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');

        subject.beginEdit(drawing);
        subject.handleMouseup(<Attr>{ value: 'true' });
  
        expect(editDrawingSpy).not.toHaveBeenCalled();
        expect(subject.isEditing(drawing)).toBe(false)
      });
    });

    describe('with changes', () => {
      it('clicking on an item without a data-save attr should cancel edit mode and save changes', fakeAsync(() => {
        const drawing = <DrawingListModel>{ name: 'name', id: 'drawing-id'  };
        const facadeStub = TestBed.get(DrawingsFacade)
        const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');
  
        subject.beginEdit(drawing);
        drawing.name = 'new name';
        subject.handleMouseup(null);
        tick(20);
  
        expect(editDrawingSpy).toHaveBeenCalledWith('drawing-id', 'new name', 'name');
        expect(subject.isEditing(drawing)).toBe(false)
      }));

      it('clicking on an item with a data-save attribute set to true should cancel edit mode and save changes', fakeAsync(() => {
        const drawing = <DrawingListModel>{ name: 'name', id: 'drawing-id'  };
        const facadeStub = TestBed.get(DrawingsFacade)
        const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');

        subject.beginEdit(drawing);
        drawing.name = 'new name';
        subject.handleMouseup(<Attr>{ value: 'true' });
        tick(20);
  
        expect(editDrawingSpy).toHaveBeenCalledWith('drawing-id', 'new name', 'name');
        expect(subject.isEditing(drawing)).toBe(false)
      }));
    });

    it('clicking on an item with a data-save attribute set to false should NOT cancel the edit or save changes', () => {
      const drawing = <DrawingListModel>{};
      const facadeStub = TestBed.get(DrawingsFacade)
      const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');

      subject.beginEdit(drawing);
      drawing.name = 'new name'
      subject.handleMouseup(<Attr>{ value: 'false' });

      expect(editDrawingSpy).not.toHaveBeenCalled();
      expect(subject.isEditing(drawing)).toBe(true)
    });
  });
});
