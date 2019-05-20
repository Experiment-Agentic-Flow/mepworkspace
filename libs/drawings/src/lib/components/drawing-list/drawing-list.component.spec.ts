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
import { DevextremeTestDoublesModule, DxListTestDoubleComponent, DxPopupTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';

describe('DrawingListComponent', () => {

  // @Component({
  //   // tslint:disable-next-line:component-selector
  //   selector: 'dx-list',
  //   template: ''
  // })
  // class DxListStubComponent {
  //   @Input() dataSource: DataSource;
  //   @Input() allowItemReordering: boolean;
  //   @Input() allowItemDeleting: boolean;
  //   @Input() searchEnabled: boolean;
  //   @Input() searchExpr: string;
  //   @Input() focusStateEnabled: boolean;
  //   @Input() activeStateEnabled: boolean;
  //   @Input() hoverStateEnabled: boolean;
  //   @Input() noDataText: string;
  // }
  // @Component({
  //   // tslint:disable-next-line:component-selector
  //   selector: 'dx-popup',
  //   template: '',
  // })
  // class DxPopupStubComponent {
  //   @Input() visible: any;
  //   @Input() showTitle: any;
  //   @Input() closeOnOutsideClick: any;
  //   @Input() title: any;
  //   @Input() dragEnabled: any;
  //   onHidden() { }
  // }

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

  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }

  let fixture: ComponentFixture<DrawingListComponent>;
  let subject: DrawingListComponent;

  beforeEach(async(() => {

    const drawingsFacadeStub = <any>{
      deleteDrawing(drawingId: string) { },
      editDrawingName: () => { },
      editDrawingOrder: () => { }
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, CommonModule, DevextremeTestDoublesModule],
      declarations: [
        DrawingListComponent,
        DrawingListItemStubDirective,
        //DxListStubComponent,
        DxTemplateStubDirective,
        // DxPopupStubComponent,
        DxLoadIndicatorStubComponent,
        BusyStubDirective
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
      .queryAll(By.directive(DxPopupTestDoubleComponent))
      .map(e => e.injector.get(DxPopupTestDoubleComponent))[0];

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
    const dxPopupStub: DxPopupTestDoubleComponent = fixture.debugElement
      .queryAll(By.directive(DxPopupTestDoubleComponent))
      .map(e => e.injector.get(DxPopupTestDoubleComponent))[0];

    expect(dxPopupStub.title).toEqual('drawing-name');
  });

  it('should display a busy indicator while drawing image is loading', () => {

    // Arrange
    const drawingModel = <any>{ imagePath: 'drawing-img-path' };

    // Act
    subject.previewDrawing(drawingModel);
    fixture.detectChanges()

    // Assert
    expect(subject.hasImageLoaded).toBeFalsy();
  });

  it('should hide the busy indicator when the drawing image has loaded', () => {
    // Arrange
    const itemClickEventData = <any>{ imagePath: 'drawing-img-path' };

    // Act
    subject.imageLoaded();
    fixture.detectChanges();

    expect(subject.hasImageLoaded).toBeTruthy();
  });

  fdescribe('drawings input property', () => {
    it('should setup the drawings data source that is sorted to display converting drawings first', () => {
      // Arrange
      const dxListStub = fixture.debugElement
        .queryAll(By.directive(DxListTestDoubleComponent))
        .map(e => e.injector.get(DxListTestDoubleComponent))[0];

      // Act
      subject.drawings = <any>[{ id: 'drawing-id', uploadedDate: '2018-01-01' }, { id: 'converting-drawing-id', uploadedDate: '' }]
      fixture.detectChanges();

      // Assert
      expect(dxListStub.dataSource).toBeDefined();
      expect(dxListStub.dataSource.loadOptions().sort[0]).toEqual({ getter: "isConverting", desc: false });
    });

    it('should not replace the currently editing drawing when the drawing input receives new drawings', ()=> {
      const dxListStub = fixture.debugElement
        .queryAll(By.directive(DxListTestDoubleComponent))
        .map(e => e.injector.get(DxListTestDoubleComponent))[0];

      subject.drawings = <any>[
        { id: 'drawing-id-a', name: 'drawing-a' },
        { id: 'drawing-id-b', name: 'drawing-b' }
      ]
      fixture.detectChanges();

      subject.beginEdit(new DrawingListModel(<any>{ id: 'drawing-id-a', name: 'drawing-a-edited' }));
      fixture.detectChanges();

      // Act
      subject.drawings = <any>[{ id: 'drawing-id-a', name: 'drawing-a' }, { id: 'drawing-id-b', name: 'drawing-b' }]
      fixture.detectChanges();

      // Assert
      expect(dxListStub.dataSource.store()._array).toContain(new DrawingListModel(<any>{ id: 'drawing-id-a', name: 'drawing-a-edited' }))
    });

    it('should replace the currently editing drawing when the drawing input receives new drawings and the edit is invalid', ()=> {
      const dxListStub = fixture.debugElement
        .queryAll(By.directive(DxListTestDoubleComponent))
        .map(e => e.injector.get(DxListTestDoubleComponent))[0];

      subject.drawings = <any>[
        { id: 'drawing-id-a', name: 'drawing-a' },
        { id: 'drawing-id-b', name: 'drawing-b' }
      ]
      fixture.detectChanges();

      subject.beginEdit(new DrawingListModel(<any>{ id: 'drawing-id-a', name: '' }));
      fixture.detectChanges();

      // Act
      subject.drawings = <any>[{ id: 'drawing-id-a', name: 'drawing-a' }, { id: 'drawing-id-b', name: 'drawing-b' }]
      fixture.detectChanges();

      // Assert
      expect(dxListStub.dataSource.store()._array).toContain(new DrawingListModel(<any>{ id: 'drawing-id-a', name: 'drawing-a' }))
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

    it('hitting enter when in edit mode when there are invalid edits should not save changes and remain in edit mode', ()=>{
      const drawing = <DrawingListModel>{id:'drawing-a', name: 'name' };
      const facadeStub = TestBed.get(DrawingsFacade)
      const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');

      subject.beginEdit(drawing);
      drawing.name = ' ';
      subject.handleKeyup('Enter');

      expect(editDrawingSpy).not.toHaveBeenCalled();
      expect(subject.isEditing(drawing)).toBe(true)
    });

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
        const drawing = <DrawingListModel>{ name: 'name', id: 'drawing-id' };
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
        const drawing = <DrawingListModel>{ name: 'name', id: 'drawing-id' };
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

    describe('invalid changes', () => {
      it('should leave editing mode and revert changes without calling save', ()=>{
        const drawing = <DrawingListModel>{id:'drawing-a', name: 'drawing-a' };
        const facadeStub = TestBed.get(DrawingsFacade)
        const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');

        subject.beginEdit(drawing);
        drawing.name = ' ';
        subject.handleMouseup(null);

        expect(drawing.name).toEqual('drawing-a')
        expect(subject.isEditing(drawing)).toBe(false)
        expect(editDrawingSpy).not.toHaveBeenCalled();
      });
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

  describe('re-ordering', () => {

    fit('should be disabled when editing a drawing', ()=>{

      // Arrange
      const dxListStub = fixture.debugElement
      .queryAll(By.directive(DxListTestDoubleComponent))
      .map(e => e.injector.get(DxListTestDoubleComponent))[0];
      subject.drawings = <any>[];

      // Act
      subject.beginEdit(<any>{name: 'editing'})
      fixture.detectChanges();

      // Assert
      expect(dxListStub.allowItemReordering).toBeFalsy();
    });

    fit('should remain disabled when editing a drawing and the list is refreshed', ()=>{

      // Arrange
      const dxListStub = fixture.debugElement
      .queryAll(By.directive(DxListTestDoubleComponent))
      .map(e => e.injector.get(DxListTestDoubleComponent))[0];
      subject.drawings = <any>[{ name: 'drawing-a'}]

      // Act
      subject.beginEdit(<any>{name: 'drawing-a-editing'})
      subject.drawings = <any>[{ name: 'drawing-a'}, { name: 'drawing-b'}]
      fixture.detectChanges();

      // Assert
      expect(dxListStub.allowItemReordering).toBeFalsy();
    });

    fit('should be enabled when editing a drawing is cancelled', fakeAsync(()=>{
      //Arrange
      const dxListStub = fixture.debugElement
      .queryAll(By.directive(DxListTestDoubleComponent))
      .map(e => e.injector.get(DxListTestDoubleComponent))[0];

      const drawing = <any>{name: 'editing'};
      subject.drawings = [drawing];
      subject.beginEdit(drawing)

      // Act
      subject.cancelEdit(drawing)
      tick(15);
      fixture.detectChanges();

      // Assert
      expect(dxListStub.allowItemReordering).toBeTruthy();
    }));

    fit('should be enabled when editing a drawing is accepted', fakeAsync(()=>{
      // Arrange
      const dxListStub = fixture.debugElement
      .queryAll(By.directive(DxListTestDoubleComponent))
      .map(e => e.injector.get(DxListTestDoubleComponent))[0];

      const drawing = <any>{name: 'editing'};
      subject.drawings = [drawing];
      subject.beginEdit(drawing)

      // Act
      subject.acceptEdit(drawing);
      tick(15);
      fixture.detectChanges();

      // Assert
      expect(dxListStub.allowItemReordering).toBeTruthy();
    }));

    fit('should remain disabled while there are drawings currently being converted', fakeAsync(()=>{

      // Arrange
      const dxListStub = fixture.debugElement
      .queryAll(By.directive(DxListTestDoubleComponent))
      .map(e => e.injector.get(DxListTestDoubleComponent))[0];

      // Act  (Conversion Started)
      subject.drawings = <any>[{ isConverting: true}];
      tick(15);
      fixture.detectChanges();

      // Assert
      expect(dxListStub.allowItemReordering).toBeFalsy();

      // Act (Conversion Finished)
      subject.drawings = <any>[{ isConverting: false}];
      tick(15);
      fixture.detectChanges();

      // Assert
      expect(dxListStub.allowItemReordering).toBeTruthy();
    }));

    it('between - should update the drawing order value to be less than the drawing below it and greater than the drawing above it', () => {
      const drawingFacadeStub = TestBed.get(DrawingsFacade);
      const reOrderSpy = spyOn(drawingFacadeStub, 'editDrawingOrder');
      subject.drawings = <any>[
        { id: 'drawing-a-page-1', order: 1.0 },
        { id: 'drawing-a-page-2', order: 1.1 },
        { id: 'drawing-b-page-1', order: 2.0 },
      ]

      subject.drawingsDataSource = <any>{ // dx datasource after rendering
        _items: [
          { id: 'drawing-a-page-1', order: 1.0 },
          { id: 'drawing-a-page-2', order: 1.1 },
          { id: 'drawing-b-page-1', order: 2.0 },
        ],
        items() { return this._items }
      }

      const reorderEventData = <any>{ fromIndex: 2, toIndex: 1, itemData: { id: 'drawing-b-page-1', order: 2.0 } };
      subject.itemReordered(reorderEventData);

      expect(reOrderSpy).toHaveBeenCalledWith('drawing-b-page-1', 1.05, 2.0)
    })

    it('between when filtered - should update the drawing order value to be less than the drawing below it and greater than the drawing above it overall', () => {
      const drawingFacadeStub = TestBed.get(DrawingsFacade);
      const reOrderSpy = spyOn(drawingFacadeStub, 'editDrawingOrder');
      subject.drawings = <any>[
        { id: 'drawing-a-page-1', order: 0.0 },
        { id: 'drawing-b-page-2', order: 0.1 },
        { id: 'drawing-a-page-3', order: 0.2},
        { id: 'drawing-a-page-4', order: 0.3 },
      ]

      subject.drawingsDataSource = <any>{ // dx datasource when filtering on 'drawing-a'
        _items: [
          { id: 'drawing-a-page-1', order: 0.0 },
          { id: 'drawing-a-page-3', order: 0.2 },
          { id: 'drawing-a-page-4', order: 0.3 },
        ],
        items() { return this._items }
      }

      const reorderEventData = <any>{ fromIndex: 2, toIndex: 1, itemData: { id: 'drawing-a-page-4', order: 0.3 } };
      subject.itemReordered(reorderEventData);

      expect(reOrderSpy).toHaveBeenCalledWith('drawing-a-page-4', 0.15, 0.3)
    })

    it('top - should update the drawing order value less than the drawing with the lowest order value overall', () => {
      const drawingFacadeStub = TestBed.get(DrawingsFacade);
      const reOrderSpy = spyOn(drawingFacadeStub, 'editDrawingOrder');

      subject.drawings = <any>[
        { id: 'drawing-a-page-1', order: 0.0 },
        { id: 'drawing-a-page-2', order: 0.1 },
        { id: 'drawing-b-page-1', order: 1.0 },
      ]

      subject.drawingsDataSource = <any>{
        _items: [
          { id: 'drawing-a-page-1', order: 0.0 },
          { id: 'drawing-a-page-2', order: 0.1 },
          { id: 'drawing-b-page-1', order: 1.0 },
        ],
        items() { return this._items }
      }

      const reorderEventData = <any>{ fromIndex: 2, toIndex: 0, itemData: { id: 'drawing-b-page-1', order: 1.0 } };
      subject.itemReordered(reorderEventData);

      expect(reOrderSpy).toHaveBeenCalledWith('drawing-b-page-1', -0.001, 1.0)
    })

    it('top when filtered - should update the drawing order value to be less than the second drawing in the filtered list but higher than the drawing above it overall', () => {
      const drawingFacadeStub = TestBed.get(DrawingsFacade);
      const reOrderSpy = spyOn(drawingFacadeStub, 'editDrawingOrder');

      subject.drawings = <any>[
        { id: 'drawing-a-page-1', order: 1.0 },
        { id: 'drawing-b-page-1', order: 2.1 },
        { id: 'drawing-b-page-2', order: 2.2},
        { id: 'drawing-b-page-3', order: 3.3 },
      ]

      subject.drawingsDataSource = <any>{ // dx datasource when filtering on 'drawing-b'
        _items: [
          { id: 'drawing-b-page-1', order: 2.1 },
          { id: 'drawing-b-page-2', order: 2.2 },
          { id: 'drawing-b-page-3', order: 2.3 },
        ],
        items() { return this._items }
      }

      const reorderEventData = <any>{ fromIndex: 2, toIndex: 0, itemData: { id: 'drawing-b-page-3', order: 2.3 } };
      subject.itemReordered(reorderEventData);

      expect(reOrderSpy).toHaveBeenCalledWith('drawing-b-page-3', 1.55, 2.3)
    })

    it('bottom - should update the drawing order value to be greater than the last drawing', () => {
      const drawingFacadeStub = TestBed.get(DrawingsFacade);
      const reOrderSpy = spyOn(drawingFacadeStub, 'editDrawingOrder');

      subject.drawings = <any>[
        { id: 'drawing-a-page-1', order: 1.0 },
        { id: 'drawing-a-page-2', order: 1.1 },
        { id: 'drawing-b-page-1', order: 2.0 },
      ]
      subject.drawingsDataSource = <any>{
        _items: [
          { id: 'drawing-a-page-1', order: 1.0 },
          { id: 'drawing-a-page-2', order: 1.1 },
          { id: 'drawing-b-page-1', order: 2.0 }
        ],
        items() { return this._items }
      }
      const reorderEventData = <any>{ fromIndex: 0, toIndex: 2, itemData: { id: 'drawing-a-page-1', order: 1.0 } };
      subject.itemReordered(reorderEventData);

      expect(reOrderSpy).toHaveBeenCalledWith('drawing-a-page-1', 2.001, 1.0)
    })

    it('bottom when filtered - should update the drawing order value to be greater than the drawing above it in the filtered list but lower than the drawing below it overall', () => {
      const drawingFacadeStub = TestBed.get(DrawingsFacade);
      const reOrderSpy = spyOn(drawingFacadeStub, 'editDrawingOrder');

      subject.drawings = <any>[
        { id: 'drawing-a-page-1', order: 1.1 },
        { id: 'drawing-a-page-2', order: 1.2 },
        { id: 'drawing-a-page-3', order: 1.3 },
        { id: 'drawing-b-page-1', order: 2.0 },
      ]

      subject.drawingsDataSource = <any>{ // dx datasource when filtering on 'drawing-a'
        _items: [
          { id: 'drawing-a-page-1', order: 1.1 },
          { id: 'drawing-a-page-2', order: 1.2 },
          { id: 'drawing-a-page-3', order: 1.3 }
        ],
        items() { return this._items }
      }

      const reorderEventData = <any>{ fromIndex: 0, toIndex: 2, itemData: { id: 'drawing-a-page-1', order: 1.1 } };
      subject.itemReordered(reorderEventData);

      expect(reOrderSpy).toHaveBeenCalledWith('drawing-a-page-1', 1.65, 1.1)
    })

    it('between - should ignore converting drawings when determing a new order', () => {
      const drawingFacadeStub = TestBed.get(DrawingsFacade);
      const reOrderSpy = spyOn(drawingFacadeStub, 'editDrawingOrder');
      subject.drawings = <any>[
        { id: 'drawing-a-page-1', order: 1.0 },
        { id: 'drawing-a-page-2', order: 1.1 },
        { id: 'drawing-b-page-1', order: 2.0 },
      ]

      subject.drawingsDataSource = <any>{ // dx datasource after rendering
        _items: [
          { id: 'drawing-a-page-1', order: 1.0 },
          { id: 'drawing-a-page-2', order: 1.1 },
          { id: 'drawing-b-page-1', order: 2.0 },
        ],
        items() { return this._items }
      }

      const reorderEventData = <any>{ fromIndex: 2, toIndex: 1, itemData: { id: 'drawing-b-page-1', order: 2.0 } };
      subject.itemReordered(reorderEventData);

      expect(reOrderSpy).toHaveBeenCalledWith('drawing-b-page-1', 1.05, 2.0)
    })
  });
});
