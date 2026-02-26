
import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('sysque/shared/ui',{
    coverageThreshold: {
        global : {
            functions : 98,
            statements : 97,
            branches : 85,
            lines : 98,
        },
    },
});
