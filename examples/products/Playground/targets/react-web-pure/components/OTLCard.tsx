import type { ReactElement } from 'react';

import { useDIContext } from '../../../../../../dist/esm/index.react.js';
import Block from './Block.js';
import Command from './Command.js';
import Steps from './Steps.js';

export default function OTLCard(): ReactElement {
    const { i18nManager } = useDIContext();

    return (
        <Block level={1} title="OpenTelemetry (OTL)">
            <Block level={2} title={i18nManager.t('jaeger_docker')}>
                <Steps>
                    <li>
                        Run
                        <Command>
                            {`docker run -p 4317:4317 -p 4318:4318 -p 16686:16686 \\
    jaegertracing/jaeger:2.19.0`}
                        </Command>
                    </li>
                    <li>
                        Open{' '}
                        <a
                            href="http://localhost:16686"
                            rel="noopener noreferrer"
                            target="_blank"
                        >
                            localhost:16686
                        </a>
                    </li>
                </Steps>
            </Block>
        </Block>
    );
}
