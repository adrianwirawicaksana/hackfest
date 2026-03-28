'use client';

import React, { useEffect, useState } from 'react';
import { useDeviceType } from '@/app/hooks/useDeviceType';
import BackgroundDesktop from '@/app/components/background/DesktopView';
import BackgroundTablet from '@/app/components/background/TabletView';
import BackgroundMobile from '@/app/components/background/MobileView';

interface ResponsiveLayoutProps {
    children: React.ReactNode;
}

const ResponsiveLayout = ({ children }: ResponsiveLayoutProps) => {
    const [isClient, setIsClient] = useState(false);
    const device = useDeviceType();

    useEffect(() => {
        setIsClient(true);
    }, []);

    if (!isClient) return null;

    if (device === 'desktop') {
        return <BackgroundDesktop>{children}</BackgroundDesktop>;
    }

    if (device === 'tablet') {
        return <BackgroundTablet>{children}</BackgroundTablet>;
    }

    return <BackgroundMobile>{children}</BackgroundMobile>;
};

export default ResponsiveLayout;