/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { of } from "rxjs";
import { FittingTreeView } from "../../models/fitting-tree-view-vm";
import { TestBed } from "@angular/core/testing";
import { AddFittingModeFacade } from "./add-fitting-mode-facade";
import { FittingTreeViewService } from "../../../../../utils/src/lib/fitting-tree-view.service";

describe('AddFittingModeFacade', () => {
    let facade: AddFittingModeFacade;
    let fittingTreeViewServiceMock: any;
    fittingTreeViewServiceMock = {
        fittingTreeView$: of(new FittingTreeView()) as any
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                AddFittingModeFacade,
                { provide: FittingTreeViewService, useValue: fittingTreeViewServiceMock }
            ],
        });

        facade = TestBed.inject(AddFittingModeFacade);
    });

    it('should return fittingTreeViewService.fittingTreeView$ when getFittingTreeViewInstance is called', () => {
        facade.getFittingTreeViewInstance().subscribe((result) => {
            expect(result).toEqual(new FittingTreeView());
        });
    });

    it('should return getTreeViewItem result when getTreeViewItem is called', () => {
        const treeViewItem =
            {
                id: 'test',
                text: 'test',
                items: [] as FittingTreeView[]
            } as FittingTreeView;
        const treeViewDatasource = [treeViewItem] as FittingTreeView[];
        const itemFolderPath = 'test';
        const result = facade.getTreeViewItem(treeViewDatasource, itemFolderPath);
        expect(result).toEqual(treeViewItem);
    });
});