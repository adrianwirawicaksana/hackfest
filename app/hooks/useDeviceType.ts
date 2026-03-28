'use client';

import { useMediaQuery } from 'react-responsive';

export type DeviceType = 'desktop' | 'tablet' | 'mobile';

export function useDeviceType(): DeviceType {
    const isDesktop = useMediaQuery({ minWidth: 1480 });
    const isTablet = useMediaQuery({ minWidth: 768, maxWidth: 1479 });

    if (isDesktop) return 'desktop';
    if (isTablet) return 'tablet';
    return 'mobile';
}