import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { ViewOptionsComponent } from './view-options.component';
import { DxMenuModule, DxButtonModule } from 'devextreme-angular';
describe('ViewOptionsComponent', () => {
  let component: ViewOptionsComponent;
  let fixture: ComponentFixture<ViewOptionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, DxMenuModule, DxButtonModule],
      declarations: [ViewOptionsComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();

    fixture = TestBed.createComponent(ViewOptionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should set menuItemsShown to true', () => {
    component.onSubmenuShown();
    expect(component.menuItemsShown).toBeTrue();
  });
  it('should set menuItemsShown to false', () => {
    component.onSubmenuHidden();
    expect(component.menuItemsShown).toBeFalse();
  });
  it('onItemClick', () => {
    component.onItemClick({});
  });
});
