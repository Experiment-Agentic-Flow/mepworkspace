import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { AddDrawingsAutoRenameCheckboxComponent } from './add-drawings-auto-rename-checkbox.component';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { DxTooltipModule } from 'devextreme-angular';
import { AngularSvgIconModule } from 'angular-svg-icon';

describe('AddDrawingsAutoRenameCheckboxComponent', () => {
  let component: AddDrawingsAutoRenameCheckboxComponent;
  let fixture: ComponentFixture<AddDrawingsAutoRenameCheckboxComponent>;
  let drawingsFacade: DrawingsFacade;

  beforeEach(async () => {
    drawingsFacade = MockService(DrawingsFacade, {
      isAutoRenameEnabled: signal(true),
      setDrawingsAutoRenameCheckbox: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxTooltipModule,
        AngularSvgIconModule.forRoot(),
      ],
      providers: [{ provide: DrawingsFacade, useValue: drawingsFacade },
        provideZoneChangeDetection()
      ],
    })
      .overrideComponent(AddDrawingsAutoRenameCheckboxComponent, {
        set: { imports: [TranslocoModule, DxTooltipModule, AngularSvgIconModule] },
      })
      .compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AddDrawingsAutoRenameCheckboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('onAutoRenameDrawingsChange', () => {
    it('should initialize the checkbox', () => {
      const e = { target: { checked: false } as HTMLInputElement as EventTarget } as Event;

      createComponent().onAutoRenameDrawingsChange(e);

      expect(drawingsFacade.setDrawingsAutoRenameCheckbox).toHaveBeenCalledWith(false);
    });
  });
});
