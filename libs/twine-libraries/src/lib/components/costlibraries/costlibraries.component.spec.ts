import { async, ComponentFixture, TestBed } from '@angular/core/testing';
// Router needs it
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule } from "../../common/twine-common.module";
import { MatIconModule, MatIcon } from "@angular/material"
import { MockMatIconComponent } from "../../../test/TestHelper"

import { CostlibrariesComponent } from './costlibraries.component';
import { ItemRowContainerComponent } from './ItemRowContainer/ItemRowContainerComponent';

xdescribe(CostlibrariesComponent.name, () => {
  let component: CostlibrariesComponent;
  let fixture: ComponentFixture<CostlibrariesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CostlibrariesComponent, ItemRowContainerComponent ],
      imports: [RouterTestingModule, MatIconModule, TwineCommonModule]
    })
    .overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
     }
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
