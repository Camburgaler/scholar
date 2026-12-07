import { render, screen } from "@testing-library/react";
import RootLayout from "@/app/layout";
import { describe, expect, it } from "vitest";

describe("RootLayout", () => {
    it("renders the children inside the layout", () => {
        render(
            <RootLayout>
                <p>page-content</p>
            </RootLayout>,
        );

        expect(screen.getByText("page-content")).toBeTruthy();
    });

    it("renders the footer version and links", () => {
        render(
            <RootLayout>
                <p>page-content</p>
            </RootLayout>,
        );

        expect(screen.getByText("v0.1.0")).toBeTruthy();
        expect(screen.getByText("MugenMonkey").closest("a")!.href).toBe(
            "https://www.mugenmonkey.com/darksouls2",
        );
        expect(screen.getByText("Camburgaler").closest("a")!.href).toBe(
            "https://github.com/Camburgaler",
        );
        expect(screen.getByText("feature request").closest("a")!.href).toBe(
            "https://github.com/Camburgaler/scholar/issues/new?template=feature_request.md",
        );
        expect(screen.getByText("bug report").closest("a")!.href).toBe(
            "https://github.com/Camburgaler/scholar/issues/new?template=bug_report.md",
        );
    });

    it("exports the page metadata", async () => {
        const { metadata } = await import("@/app/layout");

        expect(metadata.title).toBe("SCHOLAR");
        expect(metadata.description).toBe(
            "A build optimizer for Dark Souls II: Scholar of the First Sin",
        );
    });
});
