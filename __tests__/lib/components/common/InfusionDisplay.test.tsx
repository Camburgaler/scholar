import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import EquippedWeapon from "@/lib/classes/equippedWeapon";
import InfusionDisplay from "@/lib/components/common/InfusionDisplay";
import { createMockInfusion, createMockWeapon } from "@/test/helpers/fixtures";
import { InfusionMapKey } from "@/lib/types/infusionMap";

function makeWeapon(infusionNames: string[]): EquippedWeapon {
    return EquippedWeapon.fromWeapon(
        createMockWeapon({
            Infusions: infusionNames.map((name) =>
                createMockInfusion({ Name: name as InfusionMapKey }),
            ),
        }),
    );
}

describe("InfusionDisplay", () => {
    it("renders one option per weapon infusion", () => {
        const weapon = makeWeapon(["Standard", "Magic"]);
        const updateFunc = vi.fn();

        render(<InfusionDisplay weapon={weapon} updateFunc={updateFunc} />);

        const select = screen.getByDisplayValue("Standard");

        expect(select).toBeTruthy();
        expect(select.querySelectorAll("option")).toHaveLength(2);
        expect(Array.from(select.querySelectorAll("option")).map((option) => option.textContent)).toContain("Magic");
    });

    it("is enabled when the weapon has multiple infusions and updates on change", () => {
        const weapon = makeWeapon(["Standard", "Magic"]);
        const updateFunc = vi.fn();

        render(<InfusionDisplay weapon={weapon} updateFunc={updateFunc} />);

        const select = screen.getByDisplayValue("Standard") as HTMLSelectElement;

        expect(select.disabled).toBe(false);

        fireEvent.change(select, { target: { value: "Magic" } });

        expect(updateFunc).toHaveBeenCalledTimes(1);
        expect(updateFunc.mock.calls[0][0].infusionKey).toBe("Magic");
    });

    it("is disabled when the weapon has a single infusion", () => {
        const weapon = makeWeapon(["Standard"]);
        const updateFunc = vi.fn();

        render(<InfusionDisplay weapon={weapon} updateFunc={updateFunc} />);

        const select = screen.getByDisplayValue("Standard") as HTMLSelectElement;

        expect(select.disabled).toBe(true);
    });
});
