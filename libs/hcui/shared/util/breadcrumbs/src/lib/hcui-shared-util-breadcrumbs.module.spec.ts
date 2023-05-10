import { TestBed, waitForAsync } from "@angular/core/testing";
import { HcuiSharedUtilBreadcrumbsModule } from "./hcui-shared-util-breadcrumbs.module";

describe('Hcui Shared Util Breadcrumbs Module', () => {
    beforeEach(waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HcuiSharedUtilBreadcrumbsModule],
      }).compileComponents();
    }));
  
    it('should create', () => {
      expect(HcuiSharedUtilBreadcrumbsModule).toBeDefined();
    });
});