import { act, fireEvent, screen } from "@testing-library/react";
import { useEffect } from "react";
import EquippedWeapon from "@/lib/classes/equippedWeapon";
import WeaponInventory from "@/lib/components/WeaponInventory";
import { Rings } from "@/lib/gameData";
import { useSortingConfig } from "@/lib/reducers/configs/sortingConfig";
import {
    useEquippedWeapons,
    useEquippedWeaponsDispatch,
} from "@/lib/reducers/equipment/equippedWeapons";
import {
    useEquippedRingsDispatch,
} from "@/lib/reducers/equipment/equippedRings";
import { useWeaponInventory } from "@/lib/reducers/equipment/weaponInventory";
import { renderWithProviders } from "@/test/helpers/providers";
import { describe, expect, it } from "vitest";

function WeaponInventoryProbe() {
    const inventory = useWeaponInventory();
    const sortingConfig = useSortingConfig();
    const equippedWeapons = useEquippedWeapons();

    return (
        <>
            <p>{`inventory:[${inventory.map((weapon) => weapon.name).join(",")}]`}</p>
            <p>{`infusions:[${inventory.map((weapon) => weapon.infusionKey).join(",")}]`}</p>
            <p>{`reinforcements:[${inventory
                .map((weapon) => weapon.reinforcementLevel)
                .join(",")}]`}</p>
            <p>{`left-primary:${equippedWeapons.leftPrimary.name}`}</p>
            <p>{`sorting-config:${sortingConfig}`}</p>
        </>
    );
}

function VanquishersSealRingEffect() {
    const setEquippedRings = useEquippedRingsDispatch();

    useEffect(() => {
        setEquippedRings({
            slot: 0,
            ring: Rings.find((ring) => ring.Name === "Vanquisher's Seal")!,
        });
    }, [setEquippedRings]);

    return null;
}

function EquipInventoryWeaponButton() {
    const inventory = useWeaponInventory();
    const setEquippedWeapons = useEquippedWeaponsDispatch();

    return (
        <button
            onClick={() => {
                const weapon = inventory.find(
                    (item) => item.name === "Broadsword",
                );

                if (weapon) {
                    setEquippedWeapons({
                        slot: "leftPrimary",
                        equippedWeapon:
                            EquippedWeapon.fromEquippedWeapon(weapon),
                    });
                }
            }}
        >
            equip-broadsword
        </button>
    );
}

function getInventoryScope(): HTMLElement {
    return screen.getByPlaceholderText("Search inventory...").closest("div")!
        .parentElement!;
}

function getAllWeaponsScope(): HTMLElement {
    return screen.getByPlaceholderText("Search all weapons...").closest("div")!
        .parentElement!;
}

function addToInventory(search: string, name: string) {
    fireEvent.change(screen.getByPlaceholderText("Search all weapons..."), {
        target: { value: search },
    });

    const allWeaponsScope = getAllWeaponsScope();
    const entry = Array.from(allWeaponsScope.querySelectorAll("p")).find(
        (element) => element.textContent === name,
    )!;

    fireEvent.click(entry.previousSibling as Element);
}

describe("WeaponInventory", () => {
    it("renders both search lists and the sorting configs button", () => {
        renderWithProviders(
            <>
                <WeaponInventory />
                <WeaponInventoryProbe />
            </>,
        );

        expect(
            screen.getByRole("heading", { name: "Weapon Inventory" }),
        ).toBeTruthy();
        expect(screen.getByPlaceholderText("Search inventory...")).toBeTruthy();
        expect(
            screen.getByPlaceholderText("Search all weapons..."),
        ).toBeTruthy();
        expect(
            screen.getByRole("button", { name: "Sorting configs..." }),
        ).toBeTruthy();
    });

    it("adds the default Fists weapon to the inventory on mount", () => {
        renderWithProviders(
            <>
                <WeaponInventory />
                <WeaponInventoryProbe />
            </>,
        );

        expect(screen.getByText("inventory:[Fists]")).toBeTruthy();
        expect(
            Array.from(getInventoryScope().querySelectorAll("p")).some(
                (element) => element.textContent === "Fists",
            ),
        ).toBe(true);
    });

    it("adds a weapon from the all-weapons list to the inventory", () => {
        renderWithProviders(
            <>
                <WeaponInventory />
                <WeaponInventoryProbe />
            </>,
        );

        addToInventory("fire broadsword", "Fire Broadsword");

        expect(screen.getByText("inventory:[Fists,Broadsword]")).toBeTruthy();
    });

    it("removes a weapon from the inventory", () => {
        renderWithProviders(
            <>
                <WeaponInventory />
                <WeaponInventoryProbe />
            </>,
        );

        addToInventory("fire broadsword", "Fire Broadsword");

        const entry = Array.from(getInventoryScope().querySelectorAll("p")).find(
            (element) => element.textContent === "Broadsword",
        )!;

        fireEvent.click(entry.nextSibling as Element);

        expect(screen.getByText("inventory:[Fists]")).toBeTruthy();
    });

    it("does not render a remove control for Fists", () => {
        renderWithProviders(<WeaponInventory />);

        const fistsEntry = Array.from(
            getInventoryScope().querySelectorAll("p"),
        ).find((element) => element.textContent === "Fists")!;

        expect(fistsEntry.nextSibling).toBeNull();
    });

    it("renders infusion and reinforcement controls in the inventory rows", () => {
        renderWithProviders(<WeaponInventory />);

        const row = Array.from(
            getInventoryScope().querySelectorAll("p"),
        ).find((element) => element.textContent === "Fists")!
            .closest("div")!.parentElement!;

        const selects = row.querySelectorAll("select");

        expect(selects.length).toBe(2);
    });

    it("opens the weapon sorting configs", () => {
        renderWithProviders(
            <>
                <WeaponInventory />
                <WeaponInventoryProbe />
            </>,
        );

        fireEvent.click(
            screen.getByRole("button", { name: "Sorting configs..." }),
        );

        expect(screen.getByText("sorting-config:weapon")).toBeTruthy();
    });

    it("filters the all-weapons list by infusion-prefixed names", () => {
        renderWithProviders(<WeaponInventory />);

        fireEvent.change(screen.getByPlaceholderText("Search all weapons..."), {
            target: { value: "fire longsword" },
        });

        const texts = Array.from(
            getAllWeaponsScope().querySelectorAll("p"),
        ).map((element) => element.textContent);

        expect(texts.some((text) => text === "Fire Longsword")).toBe(true);
        expect(texts.some((text) => text === "Longsword")).toBe(false);
    });
});

describe("WeaponInventory equipment effects", () => {
    it("adds Fist (Vanquisher's Seal) to the inventory when the ring is equipped", () => {
        renderWithProviders(
            <>
                <VanquishersSealRingEffect />
                <WeaponInventory />
                <WeaponInventoryProbe />
            </>,
        );

        expect(
            screen.getByText("inventory:[Fist (Vanquisher's Seal)]"),
        ).toBeTruthy();
    });

    it("resets the equipped slot when an equipped weapon is removed from the inventory", () => {
        renderWithProviders(
            <>
                <EquipInventoryWeaponButton />
                <WeaponInventory />
                <WeaponInventoryProbe />
            </>,
        );

        addToInventory("fire broadsword", "Fire Broadsword");

        expect(screen.getByText("inventory:[Fists,Broadsword]")).toBeTruthy();

        act(() => {
            fireEvent.click(screen.getByText("equip-broadsword"));
        });

        expect(screen.getByText("left-primary:Broadsword")).toBeTruthy();

        const entry = Array.from(
            getInventoryScope().querySelectorAll("p"),
        ).find((element) => element.textContent === "Broadsword")!;

        fireEvent.click(entry.nextSibling as Element);

        expect(screen.getByText("inventory:[Fists]")).toBeTruthy();
        expect(screen.getByText("left-primary:Fists")).toBeTruthy();
    });

    it("updates the infusion of an inventory weapon", () => {
        renderWithProviders(
            <>
                <WeaponInventory />
                <WeaponInventoryProbe />
            </>,
        );

        addToInventory("fire broadsword", "Fire Broadsword");

        const row = Array.from(
            getInventoryScope().querySelectorAll("p"),
        ).find((element) => element.textContent === "Broadsword")!
            .closest("div")!.parentElement!;

        const infusionSelect = row.querySelectorAll("select")[0] as HTMLSelectElement;
        const nextInfusion = Array.from(infusionSelect.options).find(
            (option) => option.value !== infusionSelect.value,
        )!.value;

        fireEvent.change(infusionSelect, {
            target: { value: nextInfusion },
        });

        const expected = ["Standard", nextInfusion].join(",");

        expect(screen.getByText(`infusions:[${expected}]`)).toBeTruthy();
    });

    it("updates the reinforcement level of an inventory weapon", () => {
        renderWithProviders(
            <>
                <WeaponInventory />
                <WeaponInventoryProbe />
            </>,
        );

        addToInventory("fire broadsword", "Fire Broadsword");

        const row = Array.from(
            getInventoryScope().querySelectorAll("p"),
        ).find((element) => element.textContent === "Broadsword")!
            .closest("div")!.parentElement!;

        fireEvent.change(row.querySelectorAll("select")[1], {
            target: { value: "5" },
        });

        expect(screen.getByText("reinforcements:[0,5]")).toBeTruthy();
    });
});
