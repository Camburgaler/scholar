import { describe, expect, it } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import StatDisplay from "@/lib/components/characterInfo/StatDisplay";
import { useFocusedAttributeDispatch } from "@/lib/reducers/attributes/focusedAttribute";
import { renderWithProviders } from "@/test/helpers/providers";

function FocusVigorButton() {
    const setFocusedAttribute = useFocusedAttributeDispatch();

    return (
        <button onClick={() => setFocusedAttribute("Vigor")}>focus-vigor</button>
    );
}

describe("StatDisplay", () => {
    it("renders the stat label and a disabled input with the display value", () => {
        const { container } = renderWithProviders(
            <StatDisplay statDisplayKey="MaximumHP" isOddRow />,
        );

        const label = screen.getByText("Maximum HP:");

        expect(label).toBeTruthy();
        expect(label.getAttribute("for")).toBe("MaximumHP");

        const input = container.querySelector(
            'input[id="MaximumHP"]',
        ) as HTMLInputElement;

        expect(input.disabled).toBe(true);
        expect(input.value).not.toBe("");
    });

    it("maps physical defense display keys to their labels", () => {
        renderWithProviders(
            <>
                <StatDisplay statDisplayKey="DefenseStrike" />
                <StatDisplay statDisplayKey="DefenseSlash" />
                <StatDisplay statDisplayKey="DefenseThrust" />
            </>,
        );

        expect(screen.getByText("VS Strike:")).toBeTruthy();
        expect(screen.getByText("VS Slash:")).toBeTruthy();
        expect(screen.getByText("VS Thrust:")).toBeTruthy();
    });

    it("applies an odd row background and normal weight by default", () => {
        const { container } = renderWithProviders(
            <StatDisplay statDisplayKey="MaximumHP" isOddRow />,
        );

        const row = container.firstElementChild as HTMLElement;

        expect(row.style.backgroundColor).toContain("var(--primary)");
        expect(row.style.fontWeight).toBe("normal");
    });

    it("applies an even row background", () => {
        const { container } = renderWithProviders(
            <StatDisplay statDisplayKey="MaximumHP" />,
        );

        const row = container.firstElementChild as HTMLElement;

        expect(row.style.backgroundColor).toContain("var(--secondary)");
    });

    it("bolds stats affected by the focused attribute", () => {
        renderWithProviders(
            <>
                <FocusVigorButton />
                <StatDisplay statDisplayKey="MaximumHP" />
            </>,
        );

        const row = document.getElementById("MaximumHP") as HTMLElement;

        expect(row.style.fontWeight).toBe("normal");

        fireEvent.click(screen.getByText("focus-vigor"));

        expect(row.style.fontWeight).toBe("bold");
    });
});
