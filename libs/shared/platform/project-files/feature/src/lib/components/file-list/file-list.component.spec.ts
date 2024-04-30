import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileListComponent } from './file-list.component';
import { MockComponent } from 'ng-mocks';
import { MepInfographicCompactComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import { TranslocoTestingModule } from '@ngneat/transloco';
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
      imports: [TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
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

  it(`should emit onFileSelectionChanged on fileSelectionChanged with the file value`, () => {
    const file = { id: 'file-id', name: 'file-name' } as any;
    spyOn(component.onFileSelectionChanged, 'emit');
    component.multiSelectionEnabled = true;

    component.fileSelectionChanged(file);

    expect(component.onFileSelectionChanged.emit).toHaveBeenCalledWith(file);
  });

  it(`when multiselection is disabled, should emit onFileSelectionChanged on fileSelectionChanged`, () => {
    const file = { id: 'file-id', name: 'file-name' } as any;
    spyOn(component.onFileSelectionChanged, 'emit');
    component.multiSelectionEnabled = false;
    component.selectedFileId = file.id;
    component.activeFiles = [file];

    component.fileSelectionChanged(file);

    expect(component.onFileSelectionChanged.emit).toHaveBeenCalledWith(file);
  });
});
