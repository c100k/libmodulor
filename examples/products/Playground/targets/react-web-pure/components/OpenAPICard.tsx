import type { ReactElement } from 'react';

import { useDIContext } from '../../../../../../dist/esm/index.react.js';
import Block from './Block.js';
import Command from './Command.js';
import Steps from './Steps.js';

const SPEC_URL = 'http://localhost:7443/api/openapi.json';

export default function OpenAPICard(): ReactElement {
    const { i18nManager } = useDIContext();

    return (
        <Block level={1} title="OpenAPI">
            <Block level={2} title={i18nManager.t('openapi_spec')}>
                <a
                    href="/api/openapi.json"
                    rel="noopener noreferrer"
                    target="_blank"
                >
                    /api/openapi.json
                </a>
            </Block>
            <Block level={2} title={i18nManager.t('openapi_swagger_docker')}>
                <Steps>
                    <li>
                        Run
                        <Command>
                            {`docker run -p 8082:8080 \\
    -e SWAGGER_JSON_URL=${SPEC_URL} \\
    -e WITH_CREDENTIALS=true \\
    swaggerapi/swagger-ui:v5.32.5`}
                        </Command>
                    </li>
                    <li>
                        Open{' '}
                        <a
                            href="http://localhost:8082"
                            rel="noopener noreferrer"
                            target="_blank"
                        >
                            localhost:8082
                        </a>
                    </li>
                </Steps>
            </Block>
            <Block level={2} title={i18nManager.t('openapi_swagger_online')}>
                <Steps>
                    <li>
                        Open{' '}
                        <a
                            href="https://editor.swagger.io"
                            rel="noopener noreferrer"
                            target="_blank"
                        >
                            editor.swagger.io
                        </a>
                    </li>
                    <li>
                        File &gt; Import URL
                        <Command>{SPEC_URL}</Command>
                    </li>
                </Steps>
            </Block>
            <Block level={2} title={i18nManager.t('openapi_redoc_online')}>
                <Steps>
                    <li>
                        Download the spec
                        <Command>{`wget ${SPEC_URL}`}</Command>
                    </li>
                    <li>
                        Open{' '}
                        <a
                            href="https://redocly.github.io/redoc"
                            rel="noopener noreferrer"
                            target="_blank"
                        >
                            redocly.github.io/redoc
                        </a>{' '}
                        and upload the file
                    </li>
                </Steps>
            </Block>
        </Block>
    );
}
