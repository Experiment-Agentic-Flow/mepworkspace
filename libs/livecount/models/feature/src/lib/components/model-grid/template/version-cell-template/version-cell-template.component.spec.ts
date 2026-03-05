import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VersionCellTemplateComponent } from './version-cell-template.component';

describe('VersionCellTemplateComponent', () => {
  let component: VersionCellTemplateComponent;
  let fixture: ComponentFixture<VersionCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VersionCellTemplateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(VersionCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
