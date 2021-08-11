import { async, ComponentFixture, TestBed, fakeAsync, tick, flush } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DrawingListComponent } from './drawing-list.component';
import { Input, Component, Directive, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { By } from '@angular/platform-browser';
import * as dialog from 'devextreme/ui/dialog';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { DevextremeTestDoublesModule, DxListTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { StateService } from '../../application-services/state.service';
import { of, ReplaySubject } from 'rxjs';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { DrawingListModel } from '../../models/drawing-list.model';

describe('DrawingListComponent', () => {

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
            editDrawingOrder: () => { },
            selectedDrawingIds: () => { },
            setSelectedDrawingIds(drawingIds: string[]) { },
            selectedDrawingIds$: of()
        };

        const stateServiceStub = {
            canDeleteDrawing: () => of(false),
            enableMultiSelection$: of(true),
            enableReordering$: of(true),
            enableNewDrawingList$: of(false)
        };

        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule, CommonModule, DevextremeTestDoublesModule, TranslocoTestingModule],
            declarations: [
                DrawingListComponent,
                DrawingListItemStubDirective,
                DxTemplateStubDirective,
                DxLoadIndicatorStubComponent,
                BusyStubDirective
            ],
            providers: [
                
                { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
                { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
                { provide: StateService, useFactory: () => stateServiceStub },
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

        // Assert initially hidden
        expect(fixture.debugElement.query(By.css("#preview-popup"))).toBeNull();

        // Act
        subject.previewDrawing(drawingModel);
        fixture.detectChanges();

        // Assert
        expect(fixture.debugElement.query(By.css("#preview-popup")).nativeElement).toBeTruthy();
        expect(subject.currentlyPreviewingDrawing.imagePath).toEqual('drawing-img-path');

        // Act again
        subject.onModalClick(new Event("click"));

        // Assert
        expect(subject.currentlyPreviewingDrawing).toBeNull();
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

    it('should not page drawings', () => {
        subject.drawings = <any>[
            { id: 'drawing-id-a', name: 'drawing-a' },
        ]

        fixture.detectChanges();

        expect(subject.drawingsDataSource.paginate()).toBeFalsy();
    });

    describe('drawings input property', () => {
        it('should setup the drawings data source that is sorted to display converting drawings first', () => {

            // Arrange
            subject.drawings = <any>[{ id: 'drawing-id', uploadedDate: '2018-01-01' }, { id: 'converting-drawing-id', uploadedDate: '' }]
            fixture.detectChanges();

            const dxListStub = fixture.debugElement
                .queryAll(By.directive(DxListTestDoubleComponent))
                .map(e => e.injector.get(DxListTestDoubleComponent))[0];

            // Act
            fixture.detectChanges();

            //Assert
            expect(dxListStub.dataSource).toBeDefined();
            expect(dxListStub.dataSource.loadOptions().sort[0]).toEqual({ getter: "isConverting", desc: false });
        });

        it('should not replace the currently editing drawing when the drawing input receives new drawings', () => {

            //Arrange
            subject.drawings = <any>[
                { id: 'drawing-id-a', name: 'drawing-a' },
                { id: 'drawing-id-b', name: 'drawing-b' }
            ]

            fixture.detectChanges();

            const dxListStub = fixture.debugElement
                .queryAll(By.directive(DxListTestDoubleComponent))
                .map(e => e.injector.get(DxListTestDoubleComponent))[0];

            // Act
            subject.beginEdit(new DrawingListModel(<any>{ id: 'drawing-id-a', name: 'drawing-a-edited' }));

            subject.drawings = <any>[{ id: 'drawing-id-a', name: 'drawing-a' }, { id: 'drawing-id-b', name: 'drawing-b' }]

            fixture.detectChanges();

            // Assert
            expect(dxListStub.dataSource.store()._array).toContain(new DrawingListModel(<any>{ id: 'drawing-id-a', name: 'drawing-a-edited' }))
        });
    });

    describe('delete drawing', () => {
        it('should display an info dialog informing the user when the drawing can\'t be deleted.', fakeAsync(() => {
            const translocoService: TranslocoService = TestBed.inject(TranslocoService);
            const translocoSpy = spyOn(translocoService, 'translate');

            const stateService: StateService = TestBed.inject(StateService);
            stateService.canDeleteDrawing = () => of(false);

            const alertSpy = spyOn(dialog, "alert");
            subject.deleteDrawing(<any>{ id: "drawing.id", name: "drawing.name" });

            flush();

            expect(alertSpy).toHaveBeenCalledWith(
                translocoService.translate('drawings.cannotDeleteMessage'),
                translocoService.translate('drawings.removeDrawing'));

            expect(translocoSpy).toHaveBeenCalledTimes(4);
        }));

        it('should NOT display confirmation if the drawing can\'t be deleted.', fakeAsync(() => {
            const stateService: StateService = TestBed.inject(StateService);
            stateService.canDeleteDrawing = () => of(false);

            spyOn(dialog, "alert").and.returnValue(<any>Promise.resolve());
            const customSpy = spyOn(dialog, "custom");
            subject.deleteDrawing(<any>{ id: "drawing.id", name: "drawing.name" });

            flush();

            expect(customSpy).not.toHaveBeenCalled();
        }));

        it('should NOT display an info dialog informing the user when the drawing can be deleted.', fakeAsync(() => {
            const stateService: StateService = TestBed.inject(StateService);
            stateService.canDeleteDrawing = () => of(true);

            const alertSpy = spyOn(dialog, "alert");
            subject.deleteDrawing(<any>{ id: "drawing.id", name: "drawing.name" });

            flush();

            expect(alertSpy).not.toHaveBeenCalled();
        }));

        it('should ask for confirmation before deleting a drawing', fakeAsync(() => {
            const stateService: StateService = TestBed.inject(StateService);
            stateService.canDeleteDrawing = () => of(true);
            const drawingModel = <any>{ id: "drawing.id", name: "drawing.name" };
            const confirmSpy = spyOn(dialog, "custom").and.callThrough();

            subject.deleteDrawing(drawingModel);
            flush();

            expect(confirmSpy).toHaveBeenCalled();
        }));

        it('should call deleteDrawing with the correct id in the facade on confirmation that a drawing should be deleted', fakeAsync(() => {
            const stateService: StateService = TestBed.inject(StateService);
            stateService.canDeleteDrawing = () => of(true);

            spyOn(dialog, 'custom').and.returnValue({ show() { return Promise.resolve(true); } });
            const drawingsFacade = TestBed.inject(DrawingsFacade);

            const deleteDrawingSpy = spyOn(drawingsFacade, 'deleteDrawing');
            subject.deleteDrawing(<any>{ id: "drawing.id", name: "drawing.name" });

            flush();

            expect(deleteDrawingSpy).toHaveBeenCalledWith('drawing.id');
        }));

        it('should not call deleteDrawing if the user decides not to delete a drawing', fakeAsync(() => {
            const drawingModel = <any>{ id: "drawing.id", name: "drawing.name" };

            spyOn(dialog, 'custom').and.returnValue({ show() { return Promise.resolve(false); } });
            const drawingFacadeStub = TestBed.inject(DrawingsFacade);

            const deleteDrawingSpy = spyOn(drawingFacadeStub, 'deleteDrawing');
            subject.deleteDrawing(drawingModel);

            flush();

            expect(deleteDrawingSpy).not.toHaveBeenCalled();
        }));

        it('should display a busy indicator while determining if the drawing can be deleted.', async (done) => {
            const stateService: StateService = TestBed.inject(StateService);
            const canDeleteSource$ = new ReplaySubject<boolean>(1);
            stateService.canDeleteDrawing = () => canDeleteSource$;
            // spyOn(dialog, "alert").and.callFake(()=> {});
            let busyStub;

            subject.deleteDrawing(<any>{ id: "drawing.id", name: "drawing.name" }).then(() => {
                fixture.detectChanges();
                busyStub = fixture.debugElement
                    .queryAll(By.directive(BusyStubDirective))
                    .map(e => e.injector.get(BusyStubDirective))[0];

                expect(busyStub.mepBusy).toBeFalsy();
                done();
            });

            fixture.detectChanges();
            busyStub = fixture.debugElement
                .queryAll(By.directive(BusyStubDirective))
                .map(e => e.injector.get(BusyStubDirective))[0];

            expect(busyStub.mepBusy).toBeTruthy();
            canDeleteSource$.next(false);
        });
    });

    // xdescribe: HON-5771 HON-6781 "allowItemReordering" deprecated in DevExtreme v20.2
    // Removed because drawing list functionality is migrating to new takeoff (and re-ordering drawings has been broken for some time)
    describe('re-ordering', () => {

        it('should be disabled when editing a drawing', () => {

            subject.drawings = <any>[{ name: 'editing' }];

            subject.beginEdit(<any>{ name: 'editing' })
            fixture.detectChanges();

            const dxListStub = fixture.debugElement
                .queryAll(By.directive(DxListTestDoubleComponent))
                .map(e => e.injector.get(DxListTestDoubleComponent))[0];

            expect(dxListStub.allowItemReordering).toBeFalsy();
        });

        it('should remain disabled when editing a drawing and the list is refreshed', () => {

            // Arrange
            subject.drawings = <any>[{ name: 'drawing-a' }]
            fixture.detectChanges();

            const dxListStub = fixture.debugElement
                .queryAll(By.directive(DxListTestDoubleComponent))
                .map(e => e.injector.get(DxListTestDoubleComponent))[0];

            // Act
            subject.beginEdit(<any>{ name: 'drawing-a-editing' })
            subject.drawings = <any>[{ name: 'drawing-a' }, { name: 'drawing-b' }]
            fixture.detectChanges();

            // Assert
            expect(dxListStub.allowItemReordering).toBeFalsy();
        });

        xit('should be enabled when editing a drawing is cancelled', fakeAsync(() => {
            //Arrange
            const drawing = <any>{ name: 'editing' };
            subject.drawings = [drawing];

            fixture.detectChanges();

            const dxListStub = fixture.debugElement
                .queryAll(By.directive(DxListTestDoubleComponent))
                .map(e => e.injector.get(DxListTestDoubleComponent))[0];

            subject.beginEdit(drawing)

            // Act
            subject.cancelEdit(drawing)
            tick(15);
            fixture.detectChanges();

            // Assert
            expect(dxListStub.allowItemReordering).toBeTruthy();
        }));

        xit('should be enabled when editing a drawing is accepted', fakeAsync(() => {
            // Arrange
            const drawing = <any>{ name: 'editing' };
            subject.drawings = [drawing];

            fixture.detectChanges();
            const dxListStub = fixture.debugElement
                .queryAll(By.directive(DxListTestDoubleComponent))
                .map(e => e.injector.get(DxListTestDoubleComponent))[0];

            subject.beginEdit(drawing)

            // Act
            subject.acceptEdit(drawing);
            tick(15);
            fixture.detectChanges();

            // Assert
            expect(dxListStub.allowItemReordering).toBeTruthy();
        }));

        xit('should remain disabled while there are drawings currently being converted', fakeAsync(() => {

            // Arrange

            subject.drawings = <any>[{ isConverting: true }];
            fixture.detectChanges();

            const dxListStub = fixture.debugElement
                .queryAll(By.directive(DxListTestDoubleComponent))
                .map(e => e.injector.get(DxListTestDoubleComponent))[0];

            // Act  (Conversion Started)
            tick(15);
            fixture.detectChanges();

            // Assert
            expect(dxListStub.allowItemReordering).toBeFalsy();

            // Act (Conversion Finished)
            subject.drawings = <any>[{ isConverting: false }];
            tick(15);
            fixture.detectChanges();

            // Assert
            expect(dxListStub.allowItemReordering).toBeTruthy();
        }));

        describe('Drawing Re-ordering', () => {
            it('move between - should update the drawing order value to be less than the drawing below it and greater than the drawing above it', () => {
                const drawingFacadeStub = TestBed.inject(DrawingsFacade);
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
            });

            it('move between - should ignore converting drawings when determing a new order', () => {
                const drawingFacadeStub = TestBed.inject(DrawingsFacade);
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

            it('move between when filtered - should update the drawing order value to be less than the drawing below it and greater than the drawing above it overall', () => {
                const drawingFacadeStub = TestBed.inject(DrawingsFacade);
                const reOrderSpy = spyOn(drawingFacadeStub, 'editDrawingOrder');
                subject.drawings = <any>[
                    { id: 'drawing-a-page-1', order: 0.0 },
                    { id: 'drawing-b-page-2', order: 0.1 },
                    { id: 'drawing-a-page-3', order: 0.2 },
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

            it('move top - should update the drawing order value less than the drawing with the lowest order value overall', () => {
                const drawingFacadeStub = TestBed.inject(DrawingsFacade);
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

            it('move top when filtered - should update the drawing order value to be less than the second drawing in the filtered list but higher than the drawing above it overall', () => {
                const drawingFacadeStub = TestBed.inject(DrawingsFacade);
                const reOrderSpy = spyOn(drawingFacadeStub, 'editDrawingOrder');

                subject.drawings = <any>[
                    { id: 'drawing-a-page-1', order: 1.0 },
                    { id: 'drawing-b-page-1', order: 2.1 },
                    { id: 'drawing-b-page-2', order: 2.2 },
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

            it('move bottom - should update the drawing order value to be greater than the last drawing', () => {
                const drawingFacadeStub = TestBed.inject(DrawingsFacade);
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

            it('move bottom when filtered - should update the drawing order value to be greater than the drawing above it in the filtered list but lower than the drawing below it overall', () => {
                const drawingFacadeStub = TestBed.inject(DrawingsFacade);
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
        });
    });

    describe('begin edit', () => {
        it('should emit the editing drawing as being currently edited', () => {
            subject.ngOnInit();

            const drawing = <any>{ id: 1 };

            const emits = [];
            subject.currentlyEditingDrawing$.subscribe(x => emits.push(x));

            subject.beginEdit(drawing);

            expect(emits[1]).toBe(drawing);
        });
    });

    describe('cancel edit', () => {
        it('should no longer emit the editing drawing as being currently edited', () => {
            subject.ngOnInit();

            const drawing = <any>{ id: 1 };
            const emits = [];
            subject.currentlyEditingDrawing$.subscribe(x => emits.push(x));

            subject.cancelEdit(drawing);

            expect(emits[1]).toBe(null);
        });

        it('should revert any changes to the drawing name', () => {
            const drawing = <any>{ name: 'original drawing name' };

            subject.beginEdit(drawing);
            drawing.name = 'drawing name';
            subject.cancelEdit(drawing);

            expect(drawing.name).toBe('original drawing name');
        });
    });

    describe('acceptEdit', () => {
        it('should no longer emit the editing drawing as being currently edited when accepting a change to the current drawing', () => {
            subject.ngOnInit();

            const drawing = <any>{ name: 'drawing name' };

            const emits = [];
            subject.currentlyEditingDrawing$.subscribe(x => emits.push(x));

            subject.beginEdit(drawing);
            subject.acceptEdit(drawing);

            expect(emits[1]).toBe(drawing);
            expect(emits[2]).toBe(null);
        });

        it('should save the drawing name edit', fakeAsync(() => {
            const facadeStub = TestBed.inject(DrawingsFacade)
            const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');
            const drawing = <any>{ id: 'drawing-id', name: 'drawing name' };

            subject.beginEdit(drawing);
            drawing.name = 'new drawing name';
            subject.acceptEdit(drawing);
            tick(20);

            expect(editDrawingSpy).toHaveBeenCalledWith('drawing-id', 'new drawing name', 'drawing name');
        }));

        it('should NOT save the drawing name edit if there are no changes', () => {
            const facadeStub = TestBed.inject(DrawingsFacade)
            const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');
            const drawing = <any>{ id: 'drawing-id', name: 'drawing name' };

            subject.beginEdit(drawing);
            drawing.name = 'drawing name';
            subject.acceptEdit(drawing);

            expect(editDrawingSpy).not.toHaveBeenCalled();
        });

        it('should NOT call editDrawingName on the facade if there are no changes other than white space', () => {
            const facadeStub = TestBed.inject(DrawingsFacade)
            const editDrawingSpy = spyOn(facadeStub, 'editDrawingName');
            const drawing = <any>{ id: 'drawing-id', name: 'drawing name' };

            subject.beginEdit(drawing);
            drawing.name = 'drawing name     ';
            subject.acceptEdit(drawing);

            expect(editDrawingSpy).not.toHaveBeenCalled();
        });
    });

    describe('multi selection', () => {
        it('should enable multi selection', () => {
            //Arrange
            subject.drawings = <any>[
                { id: 'drawing-id-a', name: 'drawing-a' },
                { id: 'drawing-id-b', name: 'drawing-b' }
            ]
            const stateService = TestBed.inject(StateService);
            stateService.enableMultiSelection$ = of(true);

            // Act

            subject.ngOnInit();
            fixture.detectChanges();

            const dxListStub = fixture.debugElement
                .queryAll(By.directive(DxListTestDoubleComponent))
                .map(e => e.injector.get(DxListTestDoubleComponent))[0];

            // Assert
            expect(dxListStub.selectionMode).toEqual('multiple');
        });

        it('should not enable multi selection', () => {
            //Arrange
            const stateService = TestBed.inject(StateService);
            stateService.enableMultiSelection$ = of(false);

            subject.drawings = <any>[
                { id: 'drawing-id-a', name: 'drawing-a' },
                { id: 'drawing-id-b', name: 'drawing-b' }
            ]

            // Act
            subject.ngOnInit();
            fixture.detectChanges();

            const dxListStub = fixture.debugElement
                .queryAll(By.directive(DxListTestDoubleComponent))
                .map(e => e.injector.get(DxListTestDoubleComponent))[0];

            // Assert
            expect(dxListStub.selectionMode).toEqual('none');
        });

        it('should call dispatch setSelectedDrawingIds when onSelectionChanged event fired', () => {
            // Arrange
            subject.ngOnInit();
            subject.selectedDrawingIds = ["drawing-id-1", "drawing-id-2"];
            const drawingsFacade = TestBed.inject(DrawingsFacade);
            const setSelectedDrawingIdsSpy = spyOn(drawingsFacade, 'setSelectedDrawingIds');

            // Act
            subject.onSelectionChanged(<any>{});

            // Assert
            expect(setSelectedDrawingIdsSpy).toHaveBeenCalledWith(["drawing-id-1", "drawing-id-2"]);
        });
        it('should set setSelectedDrawingIds to empty when onSelectionChanged event fired', () => {
            // Arrange
            subject.ngOnInit();
            subject.selectedDrawingIds = [];
            const drawingsFacade = TestBed.inject(DrawingsFacade);
            const setSelectedDrawingIdsSpy = spyOn(drawingsFacade, 'setSelectedDrawingIds');

            // Act
            subject.onSelectionChanged(<any>{});

            // Assert
            expect(setSelectedDrawingIdsSpy).toHaveBeenCalledWith([]);
        });
    });

    describe('new drawing list feature', () => {
        it('should enable new drawing list feature', () => {
            //Arrange
            const stateService = TestBed.inject(StateService);
            stateService.enableNewDrawingList$ = of(true);

            // Act
            subject.ngOnInit();
            fixture.detectChanges();
            
            const divElement = fixture.debugElement.query(By.css('#scale-settings'));

            // Assert
            expect(divElement).toBeDefined();
        });

        it('should not enable new drawing list feature', () => {
            //Arrange
            const stateService = TestBed.inject(StateService);
            stateService.enableNewDrawingList$ = of(false);

            // Act
            subject.ngOnInit();
            fixture.detectChanges();
            
            const divElement = fixture.debugElement.query(By.css('#scale-settings'));

            // Assert
            expect(divElement).toBeNull();
        });

    });
});
