import { type ReactElement, useEffect, useState } from 'react';

import type { ProductManifest } from '../../../../../../dist/esm/index.js';
import { useDIContext } from '../../../../../../dist/esm/index.react.js';
import { useGlobalContext } from './GlobalContext.js';
import LangSelector from './LangSelector.js';

export default function Header(): ReactElement {
    const { container, wordingManager } = useDIContext();
    const { lang } = useGlobalContext();

    const [productManifest] = useState(
        container.get<ProductManifest>('ProductManifest'),
    );

    const [{ desc, slogan }, setInfo] = useState(wordingManager.p());

    useEffect(() => {
        setInfo(wordingManager.p());
    }, [lang, wordingManager]);

    return (
        <header
            style={{
                alignItems: 'flex-start',
                backgroundColor: 'var(--paper)',
                borderBottom: '1px solid var(--ink)',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 27,
                justifyContent: 'space-between',
                padding: 27,
            }}
        >
            <div>
                <h1 style={{ margin: 0 }}>{productManifest.name}</h1>
                <p style={{ fontSize: 17, margin: '10px 0 0' }}>{slogan}</p>
                {desc && (
                    <p style={{ color: 'var(--ink-3)', margin: '4px 0 0' }}>
                        {desc}
                    </p>
                )}
            </div>
            <LangSelector />
        </header>
    );
}
