import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material/icon";
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { TestHelper } from "../../../test/TestHelper";
import { Key } from '@grapecity/wijmo';
import { Router } from '@angular/router';

import { CreationWizardComponent } from './creation-wizard.component';

describe('CreationWizardComponent', () => {
  let component: CreationWizardComponent;
  let fixture: ComponentFixture<CreationWizardComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CreationWizardComponent],
      imports: [FormsModule, MatIconModule, RouterTestingModule, TranslocoTestingModule, TranslocoLocaleModule.init()]
    });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreationWizardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeDefined();
  });

  it('should have required UI items', () => {
    const helper = new TestHelper(fixture.debugElement);

    // Must have these
    helper.mustHaveIds(["close-button", "esc-text"]);
  });

  it("can check onKeyUp", () => { 
    const spy = spyOn(component, 'cancel'); 
      component.onKeyUp({ keyCode: Key.Escape } as KeyboardEvent); 
      expect(spy).toHaveBeenCalled(); 
  }); 

  it("can check onKeyUp1", () => { 
    const spy = spyOn(component, 'cancel'); 
      component.onKeyUp({ keyCode: Key.F1 } as KeyboardEvent); 
      expect(spy).not.toHaveBeenCalled(); 
  }); 

  it("should be onTabKeyEscape", () => {
    const spy = spyOn(component, 'cancel'); 
    component.onTabKeyEscape({ keyCode: Key.Enter } as KeyboardEvent);
    expect(spy).toHaveBeenCalled();
    
});

it("should be onTabKeyEscape1", () => {
    
  const spy = spyOn(component, 'cancel'); 
  component.onTabKeyEscape({ keyCode: Key.Space } as KeyboardEvent);
  expect(spy).toHaveBeenCalled();
    
});

it("should be onTabKeyEscape2", () => {
  const spy = spyOn(component, 'cancel'); 
  component.onTabKeyEscape({ keyCode: Key.F1 } as KeyboardEvent);
  expect(spy).not.toHaveBeenCalled();
});

it("should be cancel", () => {
  let calledUrl = `/libraries/costs/create`
  let returnedUrl = `/libraries`;
  component.callerUrl = calledUrl;
  component.returnUrl = returnedUrl;
    fixture.detectChanges();
    const router = TestBed.get(Router);
    spyOnProperty(router, 'url', 'get').and.returnValue(calledUrl)
  
    const spy=spyOn(router , 'navigate');
    component.cancel();
    expect(spy).toHaveBeenCalledWith([returnedUrl]);
});
});