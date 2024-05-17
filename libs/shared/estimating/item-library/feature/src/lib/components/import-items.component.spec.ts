import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ImportItemsComponent } from './import-items.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('ImportItemsComponent', () => {
  let component: ImportItemsComponent;
  let fixture: ComponentFixture<ImportItemsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DevextremeTestDoublesModule,
      ],
      declarations: [ImportItemsComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(ImportItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should emit popupClosed event when cancelImport is called', () => {
    initComponent();

    const emitSpy = jest.spyOn(component.popupClosed, 'emit');
    component.cancelImport();
    expect(emitSpy).toHaveBeenCalled();
  });
});
