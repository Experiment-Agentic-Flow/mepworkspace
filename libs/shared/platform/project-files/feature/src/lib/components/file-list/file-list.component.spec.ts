import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileListComponent } from './file-list.component';
import { MockComponent } from 'ng-mocks';
import { MepInfographicCompactComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { DxScrollViewComponent } from 'devextreme-angular';

describe('FileListComponent', () => {
  let component: FileListComponent;
  let fixture: ComponentFixture<FileListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        FileListComponent,
        MockComponent(DxScrollViewComponent),
        MockComponent(MepInfographicCompactComponent),
      ],
      imports: [TranslocoTestingModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();

    fixture = TestBed.createComponent(FileListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it(`should emit toggleActiveFilesSelection on toggleAllActiveFilesSelection`, () => {
    spyOn(component.toggleActiveFilesSelection, 'emit');

    component.toggleAllActiveFilesSelection();

    expect(component.toggleActiveFilesSelection.emit).toHaveBeenCalled();
  });

  it(`should emit onFileSelectionChanged on fileSelectionChanged`, () => {
    const file = { id: 'file-id', name: 'file-name' } as any;
    spyOn(component.onFileSelectionChanged, 'emit');

    component.fileSelectionChanged(file);

    expect(component.onFileSelectionChanged.emit).toHaveBeenCalledWith(file);
  });
});
