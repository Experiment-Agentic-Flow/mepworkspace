import { DrawingsPage } from '../../../common_e2e_files/pages/drawings/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../../common_e2e_files/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common_e2e_files/utils/login-helper.util';
import { uploadFilesOneByOne } from '../../../common_e2e_files/utils/upload-helper.util';
import { generateUniqueName } from '../../../common_e2e_files/utils/name-helper.util';

describe('Reorder mulit page drawings test', ()=>{
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('ReorderMultiPageDrawingsTest');

    beforeAll(()=>{        
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        uploadFilesOneByOne('4PagePDF.pdf','E3.03 Level 3 Lighting Plan.pdf');
    })

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('FAILING - Test 1 - ensure that single page drawing can be dragged and dropped between pages of multi page drawing', ()=> {
        drawingsPage.dragAndDropFromTo(4,1);
        expect(drawingsPage.getAllDrawingNames()).toEqual(['4PagePDF Page 1','E3.03 Level 3 Lighting Plan','4PagePDF Page 2','4PagePDF Page 3','4PagePDF Page 4'])
    })    
})