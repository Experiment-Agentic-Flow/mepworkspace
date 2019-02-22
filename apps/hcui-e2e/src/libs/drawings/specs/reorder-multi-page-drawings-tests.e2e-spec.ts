import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadFilesOneByOne } from '../utils/upload-helper.util';

const dateFormat = require('dateformat');

describe('ReorderDrawingsTests', ()=>{
    const drawingsPage = new DrawingsPage();
    const estimateName = 'ReorderDrawingsTests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(()=>{        
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        uploadFilesOneByOne('4PagePDF.pdf','E3.03 Level 3 Lighting Plan.pdf');
    })

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - ensure that single page drawing can be dragged and dropped between pages of multi page drawing', ()=> {
        drawingsPage.dragAndDropFromTo(4,1);
        expect(drawingsPage.getAllDrawingNames()).toEqual(['4PagePDF Page 1','E3.03 Level 3 Lighting Plan','4PagePDF Page 2','4PagePDF Page 3','4PagePDF Page 4'])
    })    
})