import { async, ComponentFixture, TestBed } from '@angular/core/testing';
// ActivatedRoute needs it
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule } from '@angular/material';

import { TwineCommonModule } from "../../common/twine-common.module";
import { CostLibraryComponent } from './cost-library.component';
import { IconButtonComponent } from '../../components/costlibraries/buttons/IconButtonComponent';
import { PrimaryButtonComponent } from '../../components/costlibraries/buttons/PrimaryButtonComponent';
import { ItemsContainerComponent } from '../../components/costlibraries/ItemsContainer/ItemsContainerComponent';

xdescribe(CostLibraryComponent.name, () => {
  let component: CostLibraryComponent;
  let fixture: ComponentFixture<CostLibraryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, TwineCommonModule],
      declarations: [CostLibraryComponent, IconButtonComponent, PrimaryButtonComponent, ItemsContainerComponent]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CostLibraryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
