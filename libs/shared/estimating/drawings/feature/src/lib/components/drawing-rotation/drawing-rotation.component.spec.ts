import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingRotationComponent } from './drawing-rotation.component';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { of } from 'rxjs';
import { FormsModule } from '@angular/forms';
import {
  DevextremeTestDoublesModule,
  DxButtonTestDoubleComponent,
  DxCheckBoxTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { Input, Directive } from '@angular/core';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { NgSelectModule } from '@ng-select/ng-select';
import { MockModule } from 'ng-mocks';

describe('DrawingRotationComponent', () => {
  let component: DrawingRotationComponent;
  let fixture: ComponentFixture<DrawingRotationComponent>;
  let drawingFacadeStub: DrawingsFacade;
  let drawingFacade: DrawingsFacade;

  @Directive({
    // eslint-disable-next-line @angular-eslint/directive-selector
    selector: '[dxTemplate]',
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  drawingFacadeStub = <any>{
    loaded$: of([]),
    allDrawingScales$: of([]),
    editDrawingScale() {},
    selectedScale$: of({}),
    suggestedScale$: of({}),
    editDrawingRotation() {},
    saveCalibratedDrawingScale() {},
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [MockModule(NgSelectModule), FormsModule, DevextremeTestDoublesModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [
        DrawingRotationComponent,
        DxTemplateStubDirective,
        DxCheckBoxTestDoubleComponent,
        DxButtonTestDoubleComponent,
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingRotationComponent);
    component = fixture.componentInstance;
    component.activeDrawing = { id: 'mockymock', rotation: 180 };
    drawingFacade = TestBed.inject(DrawingsFacade);
    spyOn(drawingFacade, 'editDrawingRotation');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call editDrawingRotation if rotation value is changed', () => {
    component.onRotationChanged(90);
    expect(drawingFacade.editDrawingRotation).toHaveBeenCalled();
  });

  describe('stackVertical', () => {
    it('should include the class vertical if stackVertical is true', () => {
      component.stackVertical = true;

      fixture.detectChanges();

      const buttonHolderDiv = fixture.debugElement.query(By.css('.button-holder'));

      expect(buttonHolderDiv.classes['vertical']).toEqual(true);
    });

    it('should not include the class vertical if stackVertical is false', () => {
      component.stackVertical = false;

      fixture.detectChanges();

      const buttonHolderDiv = fixture.debugElement.query(By.css('.button-holder'));

      expect(buttonHolderDiv.classes['vertical']).toBeUndefined();
    });
  });
});
