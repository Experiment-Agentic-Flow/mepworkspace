import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingRotationComponent } from './drawing-rotation.component';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { of } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { Input, Directive } from '@angular/core';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('DrawingRotationComponent', () => {
  let component: DrawingRotationComponent;
  let fixture: ComponentFixture<DrawingRotationComponent>;
  let drawingFacadeStub: DrawingsFacade;
  let drawingFacade: DrawingsFacade;

  @Directive({
    // tslint:disable-next-line:directive-selector
    selector: '[dxTemplate]',
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  drawingFacadeStub = <any> {
    loaded$: of([]),
    allDrawingScales$: of([]),
    editDrawingScale() {},
    selectedScale$: of({}),
    suggestedScale$: of({}),
    loadAllScales() {},
    editDrawingRotation() {},
    selectDrawingScale() {},
    saveCalibratedDrawingScale() {}
  }



  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule, DevextremeTestDoublesModule, TranslocoTestingModule],
      declarations: [ DrawingRotationComponent, DxTemplateStubDirective ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingRotationComponent);
    component = fixture.componentInstance;
    component.activeDrawing = {id:'mockymock', rotation:180};
    drawingFacade = TestBed.inject(DrawingsFacade);
    spyOn(drawingFacade, 'editDrawingRotation');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call editDrawingRotation if rotation value is changed', ()=>{

    component.onRotationChanged(90);
    expect(drawingFacade.editDrawingRotation).toHaveBeenCalled();


  })
});
