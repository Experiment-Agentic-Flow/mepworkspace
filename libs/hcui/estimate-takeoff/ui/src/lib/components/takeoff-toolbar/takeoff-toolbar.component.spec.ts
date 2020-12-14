import { HttpClientTestingModule } from '@angular/common/http/testing';
import { async, ComponentFixture, TestBed, tick, fakeAsync } from '@angular/core/testing';
import { TakeoffToolbarComponent } from './takeoff-toolbar.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxToolbarModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { Component } from '@angular/core';
import { Location } from '@angular/common';


@Component({ template: '' })
class StubComponent {}

describe('TakeoffToolbarComponent', () => {
  let component: TakeoffToolbarComponent;
  let fixture: ComponentFixture<TakeoffToolbarComponent>;
  let location: Location;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TakeoffToolbarComponent, StubComponent],
      imports: [
        TranslocoLocaleModule.init(),
        DxToolbarModule,
        TranslocoModule,
        AngularSvgIconModule,
        HttpClientTestingModule
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit searchClicked event when clicking on the Search button in the toolbar', fakeAsync(() => {
    const clickSpy = spyOn(component.searchClicked, 'emit');
    const searchButton = fixture.debugElement.nativeElement.querySelector('#estimateTakeoffSearch');
    searchButton.click();
    expect(clickSpy).toHaveBeenCalled();
  }));

  it('should emit addCustomItemClicked event when clicking on the Custom Item button in the toolbar', fakeAsync(() => {
    const clickSpy = spyOn(component.addCustomItemClicked, 'emit');
    const customItemButton = fixture.debugElement.nativeElement.querySelector('#estimateTakeoffCustomItem');
    customItemButton.click();
    expect(clickSpy).toHaveBeenCalled();
  }));

  it('should emit auditTrailClicked event when clicking on the Audit Trail button in the toolbar', fakeAsync(() => {
    const clickSpy = spyOn(component.auditTrailClicked, 'emit');
    const auditTrailButton = fixture.debugElement.nativeElement.querySelector('#estimateTakeoffAuditTrail');
    auditTrailButton.click();
    expect(clickSpy).toHaveBeenCalled();
  }));

  it('Quick takeoff (favourites) button should be hidden', fakeAsync(() => {
    const quickTakeoffButton = fixture.debugElement.nativeElement.querySelector('#quickTakeoffBtn');
    expect(quickTakeoffButton).toBeNull();
  }));

  describe('setDefaultActiveElement', () => {
    it('should call setActiveElement if defaultActiveItem is quickTakeoff', () => {
      component.defaultActiveItem = "quickTakeoff";
      const setActiveSpy = spyOn(component, "setActiveElement");

      component.setDefaultActiveElement();
      
      expect(setActiveSpy).toHaveBeenCalled();
    });

    it('should call setActiveElement if defaultActiveItem is search', () => {
      component.defaultActiveItem = "search";
      const setActiveSpy = spyOn(component, "setActiveElement");

      component.setDefaultActiveElement();
      
      expect(setActiveSpy).toHaveBeenCalled();
    });

    it('should call setActiveElement if defaultActiveItem is addCustomItem', () => {
      component.defaultActiveItem = "addCustomItem";
      const setActiveSpy = spyOn(component, "setActiveElement");

      component.setDefaultActiveElement();
      
      expect(setActiveSpy).toHaveBeenCalled();
    });

    it('should call setActiveElement if defaultActiveItem is auditTrail', () => {
      component.defaultActiveItem = "auditTrail";
      const setActiveSpy = spyOn(component, "setActiveElement");

      component.setDefaultActiveElement();
      
      expect(setActiveSpy).toHaveBeenCalled();
    });

    it('should NOT call setActiveElement if defaultActiveItem is invalid', () => {
      component.defaultActiveItem = "invalid";
      const setActiveSpy = spyOn(component, "setActiveElement");

      component.setDefaultActiveElement();
      
      expect(setActiveSpy).not.toHaveBeenCalled();
    });
  });

  describe('setActiveElement', () => {
    it('should set search to active if not currently active', () => {
      let searchElement = document.getElementById("estimateTakeoffSearch");
      component.setActiveElement(searchElement);
      fixture.detectChanges();

      searchElement = document.getElementById("estimateTakeoffSearch");
      expect(searchElement.classList).toContain('active');
    });

    it('should set search to not active if currently active', () => {
      let searchElement = document.getElementById("estimateTakeoffSearch");
      component.setActiveElement(searchElement);
      fixture.detectChanges();
      searchElement = document.getElementById("estimateTakeoffSearch");
      component.setActiveElement(searchElement);
      fixture.detectChanges();

      searchElement = document.getElementById("estimateTakeoffSearch");
      expect(searchElement.classList).not.toContain('active');
    });

    it('should change active element from auditTrail to search ', () => {
      const auditElement = document.getElementById("estimateTakeoffAuditTrail");
      let searchElement = document.getElementById("estimateTakeoffSearch");
      component.setActiveElement(auditElement);
      fixture.detectChanges();
      component.setActiveElement(searchElement);
      fixture.detectChanges();

      searchElement = document.getElementById("estimateTakeoffSearch");
      expect(searchElement.classList).toContain('active');
    });
  });

  describe('resetActiveElement', () => {
    it('should set search to not active if currently active', () => {
      let searchElement = document.getElementById("estimateTakeoffSearch");
      component.setActiveElement(searchElement);
      fixture.detectChanges();
      component.resetActiveElement();
      fixture.detectChanges();

      searchElement = document.getElementById("estimateTakeoffSearch");
      expect(searchElement.classList).not.toContain('active');
    });

    it('should fail gracefully if there are no active states to remove', () => {
      component.resetActiveElement();
      fixture.detectChanges();

      expect(component).toBeTruthy();
    });
  });
});
