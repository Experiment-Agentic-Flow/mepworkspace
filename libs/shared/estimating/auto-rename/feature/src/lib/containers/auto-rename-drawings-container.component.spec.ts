import { TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EMPTY, of } from 'rxjs';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { DxPopupComponent, DxPopupModule } from 'devextreme-angular';
import { By } from '@angular/platform-browser';

import { AutoRenameDrawingsContainerFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';

import { AutoRenameDrawingsContainerComponent } from './auto-rename-drawings-containter.component';
import { AutoRenameDrawingsSelectionComponent } from '../components/auto-rename-drawings-selection/auto-rename-drawings-selection.component';
import { AutoRenameSnapshotSelectionPanelComponent } from '../components/auto-rename-snapshot-selection-panel/auto-rename-snapshot-selection-panel.component';

describe('AutoRenameDrawingsContainerComponent', () => {
  beforeEach(waitForAsync(() => {
    const autoRenameDrawingsContainerFacadeStub = MockService(AutoRenameDrawingsContainerFacade, {
      isDrawingsSelectionPopupOpen$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, MockModule(DxPopupModule)],
      declarations: [
        AutoRenameDrawingsContainerComponent,
        MockComponent(AutoRenameSnapshotSelectionPanelComponent),
        MockComponent(AutoRenameDrawingsSelectionComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: AutoRenameDrawingsContainerFacade,
          useFactory: () => autoRenameDrawingsContainerFacadeStub,
        },
      ],
    })
      .overrideComponent(AutoRenameDrawingsContainerComponent, {
        set: {
          providers: [
            {
              provide: AutoRenameDrawingsContainerFacade,
              useFactory: () => autoRenameDrawingsContainerFacadeStub,
            },
          ],
        },
      })
      .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(AutoRenameDrawingsContainerComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('Drawings selection popup component', () => {
    describe('configuration', () => {
      let drawingsSelectionPopupComponent: DxPopupComponent;
      beforeEach(() => {
        const autoRenameDrawingsContainerFacade = TestBed.inject(AutoRenameDrawingsContainerFacade);
        autoRenameDrawingsContainerFacade.isDrawingsSelectionPopupOpen$ = of(true);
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

    it('should not show drawings popup when snapshot selection is not completed', () => {
      const autoRenameDrawingsContainerFacade = TestBed.inject(AutoRenameDrawingsContainerFacade);
      autoRenameDrawingsContainerFacade.isDrawingsSelectionPopupOpen$ = of(false);
      const fixture = TestBed.createComponent(AutoRenameDrawingsContainerComponent);
      fixture.detectChanges();

      const drawingsSelectionPopupComponent = fixture.debugElement.query(By.directive(DxPopupComponent));

      expect(drawingsSelectionPopupComponent).toBeNull();
    });
  });

  it('should emit event when component is destroyed', () => {
    const autoRenameDrawingsContainerFacade = TestBed.inject(AutoRenameDrawingsContainerFacade);
    spyOn(autoRenameDrawingsContainerFacade, 'destroyed');
    const fixture = TestBed.createComponent(AutoRenameDrawingsContainerComponent);
    fixture.detectChanges();

    fixture.destroy();

    expect(autoRenameDrawingsContainerFacade.destroyed).toHaveBeenCalled();
  })
});
