
import jestConfigBuilder from '../../../../jest.config-builder';
​
export default jestConfigBuilder('sysque/shared/ui',{
    coverageThreshold: {
        global : {
            functions : 98,
            statements : 98,
            branches : 92,
            lines : 98,
        },
    },
});