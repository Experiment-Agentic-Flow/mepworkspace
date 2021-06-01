import { HttpClientTestingModule } from '@angular/common/http/testing';
import { async, ComponentFixture, TestBed, tick, fakeAsync } from '@angular/core/testing';
import { TakeoffToolbarComponent } from './takeoff-toolbar.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxToolbarModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { Component } from '@angular/core';
import { WindowToken } from '../../window';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ToolbarOptions } from '../models/toolbar-options';

@Component({ template: '' })
class StubComponent {}

describe('TakeoffToolbarComponent', () => {
  let component: TakeoffToolbarComponent;
  let fixture: ComponentFixture<TakeoffToolbarComponent>;

  beforeEach(async(() => {
    const mockWindow = {
      location: {
        _href: '',
        set href(url: string) {
          this._href = url;
        },
        get href() {
          return this._href;
        }
      }
    };

    TestBed.configureTestingModule({
      declarations: [TakeoffToolbarComponent, StubComponent],
      providers: [
        { provide: WindowToken, useFactory: () => mockWindow },
        { provide: Window, useFactory: () => mockWindow },
      ],
      imports: [
        TranslocoLocaleModule.init(),
        DxToolbarModule,
        TranslocoModule,
        AngularSvgIconModule,
        HttpClientTestingModule,
        RouterTestingModule,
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

  it('favourites takeoff button should be hidden', fakeAsync(() => {
    const favoritesTakeoffButton = fixture.debugElement.nativeElement.querySelector('#favoritesTakeoffBtn');
    expect(favoritesTakeoffButton).toBeNull();
  }));

  describe('ngOnInit', () => {
    it ('should assign the last value of the router url path to defaultActiveItem if defaultActiveItem is not set', () =>{
      const router = TestBed.inject(Router);
      component.defaultActiveItem = undefined;
      spyOnProperty(router, 'url', 'get').and.returnValue('/test-route');
      component.ngOnInit();
      expect(component.defaultActiveItem).toEqual('test-route');
    });

    it ('should not assign the last value of the router url path to defaultActiveItem if defaultActiveItem is set', () =>{
      const router = TestBed.inject(Router);
      component.defaultActiveItem = '/test';
      spyOnProperty(router, 'url', 'get').and.returnValue('/test-route');
      component.ngOnInit();
      expect(component.defaultActiveItem).not.toEqual('test-route');
    });
  });
  
  describe('setDefaultActiveElement', () => {
    it('should call setActiveElement if defaultActiveItem has Favorites value', () => {
      component.defaultActiveItem = ToolbarOptions.Favorites;
      const setActiveSpy = spyOn(component, "setActiveElement");

      component.setDefaultActiveElement();

      expect(setActiveSpy).toHaveBeenCalled();
    });

    it('should call setActiveElement if defaultActiveItem has Search value', () => {
      component.defaultActiveItem = ToolbarOptions.Search;
      const setActiveSpy = spyOn(component, "setActiveElement");

      component.setDefaultActiveElement();

      expect(setActiveSpy).toHaveBeenCalled();
    });

    it('should call setActiveElement if defaultActiveItem has CustomItem value', () => {
      component.defaultActiveItem = ToolbarOptions.CustomItem;
      const setActiveSpy = spyOn(component, "setActiveElement");

      component.setDefaultActiveElement();

      expect(setActiveSpy).toHaveBeenCalled();
    });

    it('should call setActiveElement if defaultActiveItem has AuditTrail value', () => {
      component.defaultActiveItem = ToolbarOptions.AuditTrail;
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

    it('should set search to not active if currently active on graphical takeoff', () => {
      let searchElement = document.getElementById('estimateTakeoffSearch');
      component.setActiveElement(searchElement);
      fixture.detectChanges();
      searchElement = document.getElementById('estimateTakeoffSearch');
      component.setActiveElement(searchElement);
      fixture.detectChanges();

      searchElement = document.getElementById('estimateTakeoffSearch');
      expect(searchElement.classList).not.toContain('active');
    });

    it('search should stay active if currently active on estimate takeoff', () => {
      const ESTIMATE_TAKEOFF_URL = '/estimate-takeoff';
      const window: Window = TestBed.inject(Window);
      spyOnProperty(window.location, "href").and.returnValue(window.location.href + ESTIMATE_TAKEOFF_URL);

      let searchElement = document.getElementById('estimateTakeoffSearch');
      component.setActiveElement(searchElement);
      fixture.detectChanges();
      searchElement = document.getElementById('estimateTakeoffSearch');
      component.setActiveElement(searchElement);
      fixture.detectChanges();

      searchElement = document.getElementById('estimateTakeoffSearch');
      expect(searchElement.classList).toContain('active');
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

  describe('isAddTakeoffDisabled',() => {
    it('should set the estimateTakeoffSearch to disabled and active to false when isAddTakeoffDisabled is true', () => {
      let searchElement = document.getElementById('estimateTakeoffSearch');
      component.setActiveElement(searchElement);

      component.isAddTakeoffDisabled = true;    
      fixture.detectChanges();
      
      const estimateTakeoffSearch = fixture.debugElement.query(By.css('#estimateTakeoffSearch'));
      searchElement = document.getElementById('estimateTakeoffSearch');
      
      expect(searchElement.classList).not.toContain('active');
      expect(estimateTakeoffSearch.nativeNode.classList).toContain("disabled");
    });
  
    it('should not set the estimateTakeoffSearch to disabled and active to false when isAddTakeoffDisabled is false', () => {
      let searchElement = document.getElementById('estimateTakeoffSearch');
      component.setActiveElement(searchElement);
      
      component.isAddTakeoffDisabled = false;    
      fixture.detectChanges();

      const estimateTakeoffSearch = fixture.debugElement.query(By.css('#estimateTakeoffSearch'));
      searchElement = document.getElementById('estimateTakeoffSearch');
      
      expect(estimateTakeoffSearch.nativeNode.classList).not.toContain("disabled");
      expect(searchElement.classList).toContain('active');
    });

    it('should set the estimateTakeoffCustomItem to disabled when isAddTakeoffDisabled is true', () => {
      let searchElement = document.getElementById('estimateTakeoffCustomItem');
      component.setActiveElement(searchElement);

      component.isAddTakeoffDisabled = true;    
      fixture.detectChanges();
      
      const estimateTakeoffCustomItem = fixture.debugElement.query(By.css('#estimateTakeoffCustomItem'));
      searchElement = document.getElementById('estimateTakeoffCustomItem');
      
      expect(searchElement.classList).not.toContain('active');
      expect(estimateTakeoffCustomItem.nativeNode.classList).toContain("disabled");
    });
  
    it('should not set the estimateTakeoffCustomItem to disabled when isAddTakeoffDisabled is false', () => {
      let searchElement = document.getElementById('estimateTakeoffCustomItem');
      component.setActiveElement(searchElement);
      
      component.isAddTakeoffDisabled = false;    
      fixture.detectChanges();

      const estimateTakeoffCustomItem = fixture.debugElement.query(By.css('#estimateTakeoffCustomItem'));
      searchElement = document.getElementById('estimateTakeoffCustomItem');

      expect(estimateTakeoffCustomItem.nativeNode.classList).not.toContain("disabled");
      expect(searchElement.classList).toContain('active');
    });

    it('should set the estimateTakeoffAuditTrail to disabled when isAddTakeoffDisabled is true', () => {
      let searchElement = document.getElementById('estimateTakeoffAuditTrail');
      component.setActiveElement(searchElement);

      component.isAddTakeoffDisabled = true;    
      fixture.detectChanges();

      const estimateTakeoffAuditTrail = fixture.debugElement.query(By.css('#estimateTakeoffAuditTrail'));
      searchElement = document.getElementById('estimateTakeoffAuditTrail');

      expect(searchElement.classList).not.toContain('active');
      expect(estimateTakeoffAuditTrail.nativeNode.classList).toContain("disabled");
    });

    it('should not set the estimateTakeoffAuditTrail to disabled when isAddTakeoffDisabled is false', () => {
      let searchElement = document.getElementById('estimateTakeoffAuditTrail');
      component.setActiveElement(searchElement);

      component.isAddTakeoffDisabled = false;    
      fixture.detectChanges();

      const estimateTakeoffAuditTrail = fixture.debugElement.query(By.css('#estimateTakeoffAuditTrail'));
      searchElement = document.getElementById('estimateTakeoffAuditTrail');

      expect(estimateTakeoffAuditTrail.nativeNode.classList).not.toContain("disabled");
      expect(searchElement.classList).toContain('active');
    });

    it('should call resetDisabledIcons if isAddTakeoffDisabled is true', () => {
      component.isAddTakeoffDisabled = false;
      const resetDisabledIconsSpy = spyOn(component, "resetDisabledIcons");

      component.isAddTakeoffDisabled = true;

      expect(resetDisabledIconsSpy).toHaveBeenCalled();
    });

    it('should not call resetDisabledIcons if isAddTakeoffDisabled is false', () => {
      component.isAddTakeoffDisabled = false;
      const resetDisabledIconsSpy = spyOn(component, "resetDisabledIcons");

      expect(resetDisabledIconsSpy).not.toHaveBeenCalled();
    });

  });
  
});
