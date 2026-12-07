import { describe, expect, it } from "vitest";
import DamageDisplay from "@/lib/components/characterInfo/middleColumn/weaponDisplay/DamageDisplay";
import { renderWithProviders } from "@/test/helpers/providers";

describe("DamageDisplay", () => {
    it("renders one damage value per attack power type", () => {
        const { container } = renderWithProviders(
            <DamageDisplay slot="leftPrimary" />,
        );

        [
            "physical",
            "magic",
            "fire",
            "lightning",
            "dark",
            "poison",
            "bleed",
        ].forEach((id) => {
            const element = container.querySelector(`p[id="${id}"]`);

            expect(element).toBeTruthy();
        });
    });

    it("contains no NaN damage values for the default weapon", () => {
        const { container } = renderWithProviders(
            <DamageDisplay slot="leftPrimary" />,
        );

        expect(container.textContent).not.toContain("NaN");
    });

    it("aligns damage values to the end for right-hand slots", () => {
        const { container } = renderWithProviders(
            <DamageDisplay slot="rightPrimary" />,
        );

        const row = container.firstElementChild as HTMLElement;

        expect(row.style.justifyContent).toBe("end");
    });

    it("aligns damage values to the start for left-hand slots", () => {
        const { container } = renderWithProviders(
            <DamageDisplay slot="leftSecondary" />,
        );

        const row = container.firstElementChild as HTMLElement;

        expect(row.style.justifyContent).toBe("start");
    });
});
