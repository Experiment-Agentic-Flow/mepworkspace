import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MockComponent } from 'ng-mocks';
import { MergeTakeoffItemsButtonComponent } from './merge-takeoff-items-button.component';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { MergeTakeoffItemsDialogComponent } from '../merge-takeoff-items-dialog/merge-takeoff-items-dialog.component';
import { IMergeTakeoffItemsPayload } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('MergeTakeoffItemsButtonComponent', () => {
  let component: MergeTakeoffItemsButtonComponent;
  let fixture: ComponentFixture<MergeTakeoffItemsButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        MergeTakeoffItemsButtonComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
    })
      .overrideComponent(MergeTakeoffItemsButtonComponent, {
        set: {
          imports: [TranslocoModule, DxPopupModule, MockComponent(MergeTakeoffItemsDialogComponent)],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(MergeTakeoffItemsButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('openDialog', () => {
    it('should set showPopup signal to true', () => {
      // Arrange
      expect(component.showPopup()).toBe(false);

      // Act
      component.openDialog();

      // Assert
      expect(component.showPopup()).toBe(true);
    });
  });

  describe('closeDialog', () => {
    it('should set showPopup signal to false', () => {
      // Arrange
      component.showPopup.set(true);
      expect(component.showPopup()).toBe(true);

      // Act
      component.closeDialog();

      // Assert
      expect(component.showPopup()).toBe(false);
    });
  });

  describe('onMergeItems', () => {
    it('should emit the payload via the mergeItems output', () => {
      // Arrange
      const payload: IMergeTakeoffItemsPayload = {
        description: 'Item 1',
        itemType: 'type',
      };
      const emittedPayloads: IMergeTakeoffItemsPayload[] = [];
      component.mergeItems.subscribe((value) => emittedPayloads.push(value));

      // Act
      component.onMergeItems(payload);

      // Assert
      expect(emittedPayloads).toEqual([payload]);
    });
  });

  describe('mergeItems forwarding', () => {
    it('should forward the mergeItems event emitted by the dialog', () => {
      // Arrange
      component.openDialog();
      fixture.detectChanges();
      const payload: IMergeTakeoffItemsPayload = {
        description: 'Item 1',
        itemType: 'type',
      };
      const emittedPayloads: IMergeTakeoffItemsPayload[] = [];
      component.mergeItems.subscribe((value) => emittedPayloads.push(value));
      const dialog = fixture.debugElement.query(By.directive(MergeTakeoffItemsDialogComponent));

      // Act
      dialog.triggerEventHandler('mergeItems', payload);

      // Assert
      expect(emittedPayloads).toEqual([payload]);
    });
  });
});
