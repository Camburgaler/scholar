import { describe, expect, it } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { ArmorDisplay } from "@/lib/components/characterInfo/middleColumn/ArmorDisplay";
import { renderWithProviders } from "@/test/helpers/providers";

function getArmorSelect(label: string): HTMLSelectElement {
    return screen.getByRole("combobox", {
        name: `${label}:`,
    }) as HTMLSelectElement;
}

function getReinforcementSelect(): HTMLSelectElement {
    return screen
        .getAllByRole("combobox")
        .find((select) => !(select as HTMLSelectElement).id) as HTMLSelectElement;
}

describe("ArmorDisplay", () => {
    it("renders the label and the armor slot select", () => {
        renderWithProviders(<ArmorDisplay label="Helmet" />);

        expect(screen.getByText("Helmet:")).toBeTruthy();
        expect(getArmorSelect("Helmet")).toBeTruthy();
    });

    it("lists every armor piece that meets the virtual attribute requirements", () => {
        renderWithProviders(<ArmorDisplay label="Helmet" />);

        const options = Array.from(
            getArmorSelect("Helmet").querySelectorAll("option"),
        ).map((option) => option.value);

        expect(options).toContain("No Helmet");
        expect(options).toContain("Thief Mask");
        expect(options).not.toContain("Havel's Helm");
    });

    it("equips the selected armor piece on change", () => {
        renderWithProviders(<ArmorDisplay label="Helmet" />);

        fireEvent.change(getArmorSelect("Helmet"), {
            target: { value: "Thief Mask" },
        });

        expect(
            (screen.getByDisplayValue("Thief Mask") as HTMLSelectElement).value,
        ).toBe("Thief Mask");
    });

    it("renders reinforcement options for the equipped piece", () => {
        renderWithProviders(<ArmorDisplay label="Chestpiece" isOddRow />);

        const reinforcementSelect = getReinforcementSelect();
        const options = reinforcementSelect.querySelectorAll("option");

        expect(reinforcementSelect.value).toBe("0");
        expect(options.length).toBeGreaterThan(0);
        expect(options[0].textContent).toBe("+0");
    });

    it("updates the reinforcement level of the equipped piece", () => {
        renderWithProviders(<ArmorDisplay label="Chestpiece" />);

        fireEvent.change(getArmorSelect("Chestpiece"), {
            target: { value: "Pate's Armor" },
        });

        const reinforcementSelect = getReinforcementSelect();

        expect(reinforcementSelect.value).toBe("0");

        fireEvent.change(reinforcementSelect, { target: { value: "2" } });

        expect(getReinforcementSelect().value).toBe("2");
    });

    it("applies an odd row background", () => {
        const { container } = renderWithProviders(
            <ArmorDisplay label="Leggings" isOddRow />,
        );

        const row = container.firstElementChild as HTMLElement;

        expect(row.style.backgroundColor).toContain("var(--primary)");
    });
});
