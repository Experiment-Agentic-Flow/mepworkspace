import { TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EMPTY, of } from 'rxjs';

import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { DxPopupComponent, DxPopupModule } from 'devextreme-angular';
import {
  AutoRenameDrawingsSelectionFacade,
  AutoRenameSnapshotSelectionFacade,
} from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { DrawingAutoRenameSidePanelComponent } from '../components/auto-rename-drawing-side-panel/auto-rename-drawing-side-panel.component';
import { AutoRenameDrawingsContainerComponent } from './auto-rename-drawings-containter.component';
import { AutoRenameDrawingsSelectionComponent } from '../components/auto-rename-drawings-selection/auto-rename-drawings-selection.component';
import { By } from '@angular/platform-browser';

describe('AutoRenameDrawingsContainerComponent', () => {
  beforeEach(waitForAsync(() => {
    const autoRenameSnapshotSelectionFacadeStub = MockService(AutoRenameSnapshotSelectionFacade, {
      drawingNameSnapshotAreaSelected$: EMPTY,
      panelCancelClicked$: EMPTY,
    });
    const autoRenameDrawingsSelectionFacadeStub = MockService(AutoRenameDrawingsSelectionFacade);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, MockModule(DxPopupModule)],
      declarations: [
        AutoRenameDrawingsContainerComponent,
        MockComponent(DrawingAutoRenameSidePanelComponent),
        MockComponent(AutoRenameDrawingsSelectionComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: AutoRenameSnapshotSelectionFacade,
          useFactory: () => autoRenameSnapshotSelectionFacadeStub,
        },
        {
          provide: AutoRenameDrawingsSelectionFacade,
          useFactory: () => autoRenameDrawingsSelectionFacadeStub,
        },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(AutoRenameDrawingsContainerComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('Snapshot selection component', () => {
    it('should emit an event when drawing name snapshot preview component is selected', () => {
      const autoRenameSnapshotSelectionFacade = TestBed.inject(AutoRenameSnapshotSelectionFacade);
      autoRenameSnapshotSelectionFacade.drawingNameSnapshotAreaSelected$ = of({} as any);

      const fixture = TestBed.createComponent(AutoRenameDrawingsContainerComponent);
      const component = fixture.componentInstance;
      spyOn(component.drawingNameSnapshotAreaSelected, 'emit');
      fixture.detectChanges();

      expect(component.drawingNameSnapshotAreaSelected.emit).toHaveBeenCalled();
    });

    it('should emit an event when snapshot selection panel is cancelled', () => {
      const autoRenameSnapshotSelectionFacade = TestBed.inject(AutoRenameSnapshotSelectionFacade);
      autoRenameSnapshotSelectionFacade.panelCancelClicked$ = of({} as any);

      const fixture = TestBed.createComponent(AutoRenameDrawingsContainerComponent);
      const component = fixture.componentInstance;
      spyOn(component.snapshotSelectionPanelCancelled, 'emit');
      fixture.detectChanges();

      expect(component.snapshotSelectionPanelCancelled.emit).toHaveBeenCalled();
    });
  });

  describe('Drawings selection popup component', () => {
    describe('configuration', () => {
      let drawingsSelectionPopupComponent: DxPopupComponent;
      beforeEach(() => {
        const autoRenameDrawingsSelectionFacade = TestBed.inject(AutoRenameDrawingsSelectionFacade);
        autoRenameDrawingsSelectionFacade.isPopupOpen$ = of(true);
        const fixture = TestBed.createComponent(AutoRenameDrawingsContainerComponent);
        fixture.detectChanges();

        drawingsSelectionPopupComponent = fixture.debugElement
          .query(By.directive(DxPopupComponent))
          .injector.get(DxPopupComponent);
      });

      it('should set the height as auto', () => {
        expect(drawingsSelectionPopupComponent.height).toEqual('auto');
      });

      it('should set the width', () => {
        expect(drawingsSelectionPopupComponent.width).toEqual('800px');
      });

      it('should show popup title', () => {
        expect(drawingsSelectionPopupComponent.showTitle).toBeTruthy();
      });

      it('should not enable the dragging', () => {
        expect(drawingsSelectionPopupComponent.dragEnabled).toBeFalsy();
      });

      it('should enable the shading', () => {
        expect(drawingsSelectionPopupComponent.shading).toBeTruthy();
      });

      it('should not enable the hiding when click out of popup', () => {
        expect(drawingsSelectionPopupComponent.hideOnOutsideClick).toBeFalsy();
      });

      it('should not show the close button', () => {
        expect(drawingsSelectionPopupComponent.showCloseButton).toBeFalsy();
      });

      it('should set drawings selection popup visible is true', () => {
        expect(drawingsSelectionPopupComponent.visible).toBeTruthy();
      });
    });

    it('should emit an event when drawings selection popup is cancelled', () => {
      const autoRenameDrawingsSelectionFacade = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      autoRenameDrawingsSelectionFacade.isPopupOpen$ = of(true);
      spyOn(autoRenameDrawingsSelectionFacade, 'popupCancelled')
      const fixture = TestBed.createComponent(AutoRenameDrawingsContainerComponent);
      fixture.detectChanges();

      const autoRenameDrawingsSelectionComponent = fixture.debugElement.query(By.directive(AutoRenameDrawingsSelectionComponent)).injector.get(AutoRenameDrawingsSelectionComponent);
      autoRenameDrawingsSelectionComponent.selectionCancelled.emit();

      expect(autoRenameDrawingsSelectionFacade.popupCancelled).toHaveBeenCalled();
    });
  });
});
