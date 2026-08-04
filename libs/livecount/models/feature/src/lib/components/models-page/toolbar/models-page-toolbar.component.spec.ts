import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ModelsPageToolbarComponent } from './models-page-toolbar.component';

describe('ModelsPageToolbarComponent', () => {
  let component: ModelsPageToolbarComponent;
  let fixture: ComponentFixture<ModelsPageToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ModelsPageToolbarComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [provideZoneChangeDetection()],
      schemas: [NO_ERRORS_SCHEMA],
    })
      .overrideComponent(ModelsPageToolbarComponent, {
        set: { imports: [] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(ModelsPageToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose one toolbar item', () => {
    expect(component.toolbarItems.length).toBe(1);
  });

  describe('add model toolbar item', () => {
    it('should emit addModelClicked when clicked', () => {
      const emitSpy = jest.spyOn(component.addModelClicked, 'emit');

      component.toolbarItems[0].itemClicked(undefined);

      expect(emitSpy).toHaveBeenCalledWith();
    });
  });
});
