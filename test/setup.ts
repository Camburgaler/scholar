/**
 * Vitest setup file - runs before every test
 */
import "@testing-library/jest-dom";
import { vi } from "vitest";

// Silence console errors during tests that intentionally trigger them
const originalConsoleError = console.error;
console.error = (...args: unknown[]) => {
    // Filter out expected warnings (e.g., React hydration, aria issues in tests)
    if (typeof args[0] === "string") {
        const msg = args[0];
        if (msg.includes("ReactDOM.render")) return;
        if (msg.includes("act")) return;
        if (msg.includes("aria-*")) return;
    }
    originalConsoleError.apply(console, args);
};

// Mock window.matchMedia (used by many responsive UI libraries)
Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    })),
});

// Mock ResizeObserver (used by many React UI libraries)
class MockResizeObserver {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
}
Object.defineProperty(window, "ResizeObserver", {
    writable: true,
    value: MockResizeObserver,
});

// jsdom reports zero-sized elements, which renders virtualized lists empty.
// Give every element a fixed viewport so @tanstack/react-virtual renders rows.
Object.defineProperty(Element.prototype, "clientWidth", {
    configurable: true,
    get: () => 800,
});
Object.defineProperty(Element.prototype, "clientHeight", {
    configurable: true,
    get: () => 600,
});
Element.prototype.getBoundingClientRect = () =>
    ({
        width: 800,
        height: 600,
        top: 0,
        left: 0,
        bottom: 600,
        right: 800,
        x: 0,
        y: 0,
        toJSON: () => ({}),
    }) as DOMRect;

// Radix Tooltip only opens when the trigger matches ':focus-visible', which
// jsdom never applies. Treat every focused element as focus-visible.
const originalMatches = Element.prototype.matches;
Element.prototype.matches = function (this: Element, selector: string) {
    if (selector === ":focus-visible") {
        return true;
    }

    return originalMatches.call(this, selector);
} as typeof Element.prototype.matches;
