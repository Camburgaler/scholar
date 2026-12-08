import { describe, expect, it } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import RingDisplay from "@/lib/components/characterInfo/middleColumn/RingDisplay";
import { Rings } from "@/lib/gameData";
import { renderWithProviders } from "@/test/helpers/providers";

describe("RingDisplay", () => {
    it("renders the equipped ring of the slot", () => {
        renderWithProviders(<RingDisplay slot={0} />);

        expect(
            (screen.getByDisplayValue("No Ring") as HTMLSelectElement).value,
        ).toBe("No Ring");
    });

    it("renders one option per ring in the game", () => {
        renderWithProviders(<RingDisplay slot={1} />);

        const select = screen.getAllByDisplayValue("No Ring")[0];

        expect(select.querySelectorAll("option")).toHaveLength(Rings.length);
    });

    it("equips the selected ring on change", () => {
        const targetRing = Rings.find((ring) => ring.Name !== "No Ring")!;

        renderWithProviders(<RingDisplay slot={2} />);

        fireEvent.change(screen.getByDisplayValue("No Ring"), {
            target: { value: targetRing.Name },
        });

        expect(
            (screen.getByDisplayValue(targetRing.Name) as HTMLSelectElement)
                .value,
        ).toBe(targetRing.Name);
    });

    it("aligns right when rendered as a right display", () => {
        const { container } = renderWithProviders(
            <RingDisplay slot={3} isRightDisplay />,
        );

        const select = container.querySelector("select") as HTMLSelectElement;

        expect(select.style.textAlign).toBe("right");
    });

    it("aligns left by default", () => {
        const { container } = renderWithProviders(<RingDisplay slot={0} />);

        const select = container.querySelector("select") as HTMLSelectElement;

        expect(select.style.textAlign).toBe("left");
    });
});
