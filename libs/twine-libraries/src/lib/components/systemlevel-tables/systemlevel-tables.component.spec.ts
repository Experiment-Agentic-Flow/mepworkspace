import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemlevelTablesComponent } from './systemlevel-tables.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { TwineCommonModule } from '../../common/twine-common.module';
import { TestHelper } from '../../../test/TestHelper';


describe('SystemlevelTablesComponent', () => {
  let component: SystemlevelTablesComponent;
  let fixture: ComponentFixture<SystemlevelTablesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SystemlevelTablesComponent],
      imports: [RouterTestingModule, MatIconModule, TwineCommonModule],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemlevelTablesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it("should display required section UI items", () => {
        const helper = new TestHelper(fixture.debugElement);

    let elementBsDropdown = helper.getElementById("new-library-text-button");
    expect(elementBsDropdown.textContent).toContain(component.menuItems[0].text);
    expect(elementBsDropdown.textContent).toContain(component.menuItems[1].text);
    expect(elementBsDropdown.textContent).toContain(component.menuItems[2].text);
    expect(elementBsDropdown.textContent).toContain(component.getElementText("Generic_NewTable"));

    let sectionTitle = helper.getElementById("system-level-tables");
    expect(sectionTitle.textContent).toContain(component.nomenclature.title);
 });
 
 it('should have required UI items', () => {
  const helper = new TestHelper(fixture.debugElement);
  helper.mustHaveIds([ "grid-icon-button"]);
});

});
