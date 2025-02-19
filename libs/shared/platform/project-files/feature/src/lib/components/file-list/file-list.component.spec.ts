import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MepInfographicCompactComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxScrollViewComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { FileListComponent } from './file-list.component';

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
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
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
    jest.spyOn(component.toggleActiveFilesSelection, 'emit').mockImplementation();

    component.toggleAllActiveFilesSelection();

    expect(component.toggleActiveFilesSelection.emit).toHaveBeenCalled();
  });

  it(`should emit onFileSelectionChanged on fileSelectionChanged`, () => {
    const file = { id: 'file-id', name: 'file-name' } as any;
    jest.spyOn(component.onFileSelectionChanged, 'emit').mockImplementation();

    component.fileSelectionChanged(file);

    expect(component.onFileSelectionChanged.emit).toHaveBeenCalledWith(file);
  });
});
