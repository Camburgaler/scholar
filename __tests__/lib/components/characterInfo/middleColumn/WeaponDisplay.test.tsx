import { fireEvent, screen } from "@testing-library/react";
import WeaponDisplay from "@/lib/components/characterInfo/middleColumn/WeaponDisplay";
import { Rings } from "@/lib/gameData";
import { useEquippedRingsDispatch } from "@/lib/reducers/equipment/equippedRings";
import { useEquippedWeapons } from "@/lib/reducers/equipment/equippedWeapons";
import { useWeaponInventory } from "@/lib/reducers/equipment/weaponInventory";
import { renderWithProviders } from "@/test/helpers/providers";
import { describe, expect, it } from "vitest";

function WeaponDisplayProbe() {
    const equippedWeapons = useEquippedWeapons();
    const weaponInventory = useWeaponInventory();

    return (
        <>
            <p>{`slot:${equippedWeapons.rightPrimary.name}`}</p>
            <p>{`infusion:${equippedWeapons.rightPrimary.infusionKey}`}</p>
            <p>{`reinforcement:${equippedWeapons.rightPrimary.reinforcementLevel}`}</p>
            <p>{`inventory:[${weaponInventory
                .map((weapon) => weapon.name)
                .join(",")}]`}</p>
        </>
    );
}

function EquipRingButton({ name }: { name: string }) {
    const setEquippedRings = useEquippedRingsDispatch();

    return (
        <button
            onClick={() =>
                setEquippedRings({
                    slot: 0,
                    ring: Rings.find((ring) => ring.Name === name)!,
                })
            }
        >
            {`ring-${name}`}
        </button>
    );
}

describe("WeaponDisplay", () => {
    it("adds the slot weapon to the inventory on mount", () => {
        renderWithProviders(
            <>
                <WeaponDisplay slot="rightPrimary" />
                <WeaponDisplayProbe />
            </>,
        );

        expect(screen.getByText("slot:Fists")).toBeTruthy();
        expect(screen.getByText("inventory:[Fists]")).toBeTruthy();
    });

    it("equips the selected weapon and adds it to the inventory", () => {
        renderWithProviders(
            <>
                <WeaponDisplay slot="rightPrimary" />
                <WeaponDisplayProbe />
            </>,
        );

        fireEvent.change(screen.getByDisplayValue("Fists"), {
            target: { value: "Broadsword" },
        });

        expect(screen.getByText("slot:Broadsword")).toBeTruthy();
        expect(screen.getByText("inventory:[Fists,Broadsword]")).toBeTruthy();
    });

    it("swaps Fists with Fist (Vanquisher's Seal) while the ring is equipped", () => {
        renderWithProviders(
            <>
                <EquipRingButton name="Vanquisher's Seal" />
                <EquipRingButton name="No Ring" />
                <WeaponDisplay slot="rightPrimary" />
                <WeaponDisplayProbe />
            </>,
        );

        expect(screen.getByText("slot:Fists")).toBeTruthy();

        fireEvent.click(screen.getByText("ring-Vanquisher's Seal"));

        expect(screen.getByText("slot:Fist (Vanquisher's Seal)")).toBeTruthy();

        const select = screen.getByDisplayValue(
            "Fist (Vanquisher's Seal)",
        ) as HTMLSelectElement;
        const names = Array.from(select.options).map(
            (option) => option.value,
        );

        expect(names).not.toContain("Fists");
        expect(names).not.toContain("Majestic Greatsword (Left Hand)");

        fireEvent.click(screen.getByText("ring-No Ring"));

        expect(screen.getByText("slot:Fists")).toBeTruthy();
    });

    it("filters weapon options by hand", () => {
        const { container } = renderWithProviders(
            <WeaponDisplay slot="leftSecondary" />,
        );

        const select = container.querySelector(
            "#leftSecondary > select",
        ) as HTMLSelectElement;
        const names = Array.from(select.options).map(
            (option) => option.value,
        );

        expect(names).not.toContain("Majestic Greatsword (Right Hand)");
        expect(names).toContain("Majestic Greatsword (Left Hand)");
        expect(names).not.toContain("Fist (Vanquisher's Seal)");
    });

    it("updates the infusion and reinforcement of the equipped weapon", () => {
        const { container } = renderWithProviders(
            <>
                <WeaponDisplay slot="rightPrimary" />
                <WeaponDisplayProbe />
            </>,
        );

        fireEvent.change(screen.getByDisplayValue("Fists"), {
            target: { value: "Broadsword" },
        });

        const selects = container.querySelectorAll("#rightPrimary select");

        expect(selects.length).toBe(3);

        fireEvent.change(selects[1], { target: { value: "Magic" } });

        expect(screen.getByText("infusion:Magic")).toBeTruthy();

        fireEvent.change(selects[2], { target: { value: "3" } });

        expect(screen.getByText("reinforcement:3")).toBeTruthy();
    });
});
