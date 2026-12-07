import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import EquippedWeapon from "@/lib/classes/equippedWeapon";
import ReinforcementDisplay from "@/lib/components/common/ReinforcementDisplay";
import { createMockWeapon } from "@/test/helpers/fixtures";

describe("ReinforcementDisplay", () => {
    it("renders one option per reinforcement level", () => {
        const weapon = EquippedWeapon.fromWeapon(
            createMockWeapon({ MaxReinforcementLevel: 5 }),
        );
        const updateFunc = vi.fn();

        render(
            <ReinforcementDisplay weapon={weapon} updateFunc={updateFunc} />,
        );

        const select = screen.getByDisplayValue("+0") as HTMLSelectElement;

        expect(select.querySelectorAll("option")).toHaveLength(6);
        expect(select.disabled).toBe(false);
    });

    it("updates the reinforcement level on change", () => {
        const weapon = EquippedWeapon.fromWeapon(
            createMockWeapon({ MaxReinforcementLevel: 5 }),
        );
        const updateFunc = vi.fn();

        render(
            <ReinforcementDisplay weapon={weapon} updateFunc={updateFunc} />,
        );

        fireEvent.change(screen.getByDisplayValue("+0"), {
            target: { value: "3" },
        });

        expect(updateFunc).toHaveBeenCalledTimes(1);
        expect(updateFunc.mock.calls[0][0].reinforcementLevel).toBe(3);
    });

    it("is disabled when the weapon cannot be reinforced", () => {
        const weapon = EquippedWeapon.fromWeapon(
            createMockWeapon({ MaxReinforcementLevel: 0 }),
        );
        const updateFunc = vi.fn();

        render(
            <ReinforcementDisplay weapon={weapon} updateFunc={updateFunc} />,
        );

        const select = screen.getByDisplayValue("+0") as HTMLSelectElement;

        expect(select.disabled).toBe(true);
    });
});
