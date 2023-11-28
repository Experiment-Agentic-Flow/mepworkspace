import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ColumnOptionsContainerComponent } from './column-options-container.component';

describe('ColumnOptionsContainerComponentTsComponent', () => {
  let component: ColumnOptionsContainerComponent;
  let fixture: ComponentFixture<ColumnOptionsContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ColumnOptionsContainerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ColumnOptionsContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit cancel clicked event on Cancel Button Click', () => {
    let cancelSpy = spyOn(component.columnOptionsPanelClosed,"emit");
    component.onCancelButtonClick();

    expect(cancelSpy).toHaveBeenCalled();
  });
});
