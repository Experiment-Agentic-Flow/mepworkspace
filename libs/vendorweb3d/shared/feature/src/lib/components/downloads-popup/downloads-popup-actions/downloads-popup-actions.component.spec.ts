import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DownloadsPopupActionsComponent } from './downloads-popup-actions.component';
import { DxButtonModule } from 'devextreme-angular';

describe('DownloadsPopupActionsComponent', () => {
  let component: DownloadsPopupActionsComponent;
  let fixture: ComponentFixture<DownloadsPopupActionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DownloadsPopupActionsComponent],
      imports: [DxButtonModule],
    }).compileComponents();

    fixture = TestBed.createComponent(DownloadsPopupActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit clear event', () => {
    jest.spyOn(component.clear, 'emit');

    component.clearList();

    expect(component.clear.emit).toHaveBeenCalled();
  });

  it('should emit add event', () => {
    jest.spyOn(component.add, 'emit');

    component.addToDownload();

    expect(component.add.emit).toHaveBeenCalled();
  });

  it('should emit download event', () => {
    jest.spyOn(component.download, 'emit');

    component.downloadFiles();

    expect(component.download.emit).toHaveBeenCalled();
  });

  it('should emit cancel event', () => {
    jest.spyOn(component.cancel, 'emit');

    component.cancelDownloading();

    expect(component.cancel.emit).toHaveBeenCalled();
  });
});
