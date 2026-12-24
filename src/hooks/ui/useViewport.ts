import { useSyncExternalStore } from "react";

const DESKTOP_QUERY = "(min-width: 1024px)";
const TABLET_QUERY = "(min-width: 768px)";
const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

function subscribeMediaQuery(query: string, callback: () => void) {
    if (typeof window === "undefined") {
        return () => { };
    }
    const media = window.matchMedia(query);
    media.addEventListener("change", callback); // update the device type if change
    return () => media.removeEventListener("change", callback);
}

function getMediaSnapshot(query: string): boolean {
    if (typeof window === "undefined") return false;
    return window.matchMedia(query).matches;
}

function getServerSnapshot(): boolean {
    // Always return false on the server for a consistent hydration baseline.
    // Visual layout switching is handled by pure Tailwind CSS classes (lg:, md:).
    return false;
}

function useMediaQuery(query: string): boolean {
    return useSyncExternalStore(
        (callback) => subscribeMediaQuery(query, callback),
        () => getMediaSnapshot(query),
        getServerSnapshot
    );
}

export function useViewport() {
    const isDesktop = useMediaQuery(DESKTOP_QUERY);
    const isTabletUp = useMediaQuery(TABLET_QUERY);
    const canHover = useMediaQuery(HOVER_QUERY);

    const isTablet = isTabletUp && !isDesktop;
    const isMobile = !isTabletUp;

    return {
        isDesktop,
        isTablet,
        isMobile,
        canHover,
    };
}