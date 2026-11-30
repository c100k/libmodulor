import { type ReactElement, useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import type { ProductManifest } from '../../../../../../dist/esm/index.js';
import { useDIContext } from '../../../../../../dist/esm/index.react.js';
import { COLORS } from '../style.js';
import H1 from './base/H1.js';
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
        <View
            style={{
                backgroundColor: COLORS.paper,
                borderBottomColor: COLORS.ink,
                borderBottomWidth: 1,
                gap: 16,
                padding: 16,
            }}
        >
            <LangSelector />
            <View style={{ gap: 4 }}>
                <H1 value={productManifest.name} />
                {slogan && (
                    <Text style={{ color: COLORS.ink, fontSize: 17 }}>
                        {slogan}
                    </Text>
                )}
                {desc && <Text style={{ color: COLORS.ink3 }}>{desc}</Text>}
            </View>
        </View>
    );
}
