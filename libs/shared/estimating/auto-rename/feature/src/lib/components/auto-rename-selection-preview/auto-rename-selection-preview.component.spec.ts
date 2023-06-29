import { TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AutoRenameSelectionPreviewComponent } from './auto-rename-selection-preview.component';

describe('AutoRenameSelectionPreviewComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AutoRenameSelectionPreviewComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should emit snapshotAreaSelected event when clicked unselected snapshot area box', () => {
    const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
    const component = fixture.componentInstance;
    component.isSnapshotAreaSelected = false;
    fixture.detectChanges();

    spyOn(component.snapshotAreaSelected, 'emit');
    component.onSelectSnapshotBoxArea();

    expect(component.snapshotAreaSelected.emit).toHaveBeenCalled();
  });

  it('should not emit snapshotAreaSelected event when clicked already selected snapshot area box', () => {
    const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
    const component = fixture.componentInstance;
    component.isSnapshotAreaSelected = true;
    fixture.detectChanges();

    spyOn(component.snapshotAreaSelected, 'emit');
    component.onSelectSnapshotBoxArea();

    expect(component.snapshotAreaSelected.emit).not.toHaveBeenCalled();
  });

  [
    { image: null, isSelected: false },
    { image: 'valid-image-url', isSelected: true },
  ].forEach((imageTestData) =>
    it('isSnapshotImageSelected getter should indicate whether a snapshot image is selected', () => {
      const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
      const component = fixture.componentInstance;
      component.snapshotImageURL = imageTestData.image;

      fixture.detectChanges();

      expect(component.isSnapshotImageSelected).toEqual(imageTestData.isSelected);
    })
  );

  describe('activePreviewImage getter ', () => {
    it('should return the user selected image if any exists', () => {
      const SELECTION_BOX_USER_IMAGE_PREVIEW = 'user-image-preview';
      const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
      const component = fixture.componentInstance;
      component.snapshotImageURL = SELECTION_BOX_USER_IMAGE_PREVIEW;

      fixture.detectChanges();

      expect(component.activePreviewImage).toEqual(SELECTION_BOX_USER_IMAGE_PREVIEW);
    });

    it('should return the selection active image if user snapshot image is in progress', () => {
      const SELECTION_BOX_ACTIVE_IMAGE_PREVIEW = '/assets/estimation/images/auto-rename-selection-box-active.svg';
      const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
      const component = fixture.componentInstance;
      component.snapshotImageURL = null;
      component.isSnapshotAreaSelected = true;

      fixture.detectChanges();

      expect(component.activePreviewImage).toEqual(SELECTION_BOX_ACTIVE_IMAGE_PREVIEW);
    });

    it('should return the selection inactive image if the user did not start snapshotting', () => {
      const SELECTION_BOX_INACTIVE_IMAGE_PREVIEW = '/assets/estimation/images/auto-rename-selection-box.svg';
      const fixture = TestBed.createComponent(AutoRenameSelectionPreviewComponent);
      const component = fixture.componentInstance;
      component.snapshotImageURL = null;
      component.isSnapshotAreaSelected = false;

      fixture.detectChanges();

      expect(component.activePreviewImage).toEqual(SELECTION_BOX_INACTIVE_IMAGE_PREVIEW);
    });
  });
});
