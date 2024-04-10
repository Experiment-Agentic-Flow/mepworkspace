/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { FittingTreeViewService } from "./fitting-tree-view.service";

describe  ('FittingTreeViewService', () => {
    let service: FittingTreeViewService;
    
    beforeEach(() => {
        service = new FittingTreeViewService();
    });
    
    it('should be created', () => {
        expect(service).toBeTruthy();
    });
    
    it('should set fittingTreeViewInstance', () => {
        const fittingTreeView = {};
        service.setFittingTreeViewInstance(fittingTreeView);
        service.fittingTreeView$.subscribe((result) => {
        expect(result).toEqual(fittingTreeView);
        });
    });
    }
);