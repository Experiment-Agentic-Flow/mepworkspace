import { async, ComponentFixture, TestBed } from '@angular/core/testing';
// Router needs it
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule } from "../../common/twine-common.module";

import { CostlibrariesComponent } from './costlibraries.component';
import { ItemRowContainerComponent } from './ItemRowContainer/ItemRowContainerComponent';

xdescribe(CostlibrariesComponent.name, () => {
  let component: CostlibrariesComponent;
  let fixture: ComponentFixture<CostlibrariesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CostlibrariesComponent, ItemRowContainerComponent ],
      imports: [RouterTestingModule, TwineCommonModule]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CostlibrariesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
