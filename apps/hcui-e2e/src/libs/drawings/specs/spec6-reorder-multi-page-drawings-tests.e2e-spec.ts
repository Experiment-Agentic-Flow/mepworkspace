import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { browser } from 'protractor';

// Failing due to drawing conversion bug. These test cannot work reliably until the bug is fixed.
xdescribe('FAILING (CONVERSION BUG) Reorder mulit page drawings test', ()=>{
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('ReorderMultiPageDrawingsTest');

    beforeAll(async (done)=>{     
        await browser.waitForAngularEnabled(false);   
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        await drawingsPage.uploadSingleFile('4PagePDF.pdf', 4, 0);
        await drawingsPage.uploadSingleFile('E3.1 - Trimble WCO.pdf');
        done();
    })

    afterAll(() => {
    });
    
    it('Test 1 - ensure that single page drawing can be dragged and dropped between pages of multi page drawing', ()=> {
        drawingsPage.dragAndDropFromTo(4,1);
        expect(drawingsPage.getAllDrawingNames()).toEqual([
            '4PagePDF Page 1',
            'E3.1 - Trimble WCO',
            '4PagePDF Page 2',
            '4PagePDF Page 3',
            '4PagePDF Page 4'
        ])
    })    
})