import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadFilesOneByOne } from '../utils/upload-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { browser } from 'protractor';

describe('Reorder mulit page drawings test', ()=>{
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('ReorderMultiPageDrawingsTest');

    beforeAll(async (done)=>{        
        await loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        uploadFilesOneByOne('4PagePDF.pdf','E3.03 Level 3 Lighting Plan.pdf');
        done();
    })

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('FAILING - Test 1 - ensure that single page drawing can be dragged and dropped between pages of multi page drawing', ()=> {
        drawingsPage.dragAndDropFromTo(4,1);
        expect(drawingsPage.getAllDrawingNames()).toEqual(['4PagePDF Page 1','E3.03 Level 3 Lighting Plan','4PagePDF Page 2','4PagePDF Page 3','4PagePDF Page 4'])
    })    
})