import { fireEvent, screen } from "@testing-library/react";
import MiddleColumn from "@/lib/components/characterInfo/MiddleColumn";
import {
    Chestpieces,
    Gauntlets,
    Helmets,
    Leggings,
    Rings,
} from "@/lib/gameData";
import { useFocusedAttributeDispatch } from "@/lib/reducers/attributes/focusedAttribute";
import { useVirtualAttributesDispatch } from "@/lib/reducers/attributes/virtualAttributes";
import { useEquippedArmorSetDispatch } from "@/lib/reducers/equipment/equippedArmorSet";
import { useEquippedRingsDispatch } from "@/lib/reducers/equipment/equippedRings";
import { getArmorByName } from "@/lib/scripts/armor";
import { renderWithProviders } from "@/test/helpers/providers";
import { describe, expect, it } from "vitest";

function HeavyLoadButton() {
    const setVirtualAttributes = useVirtualAttributesDispatch();
    const setEquippedArmor = useEquippedArmorSetDispatch();
    const setEquippedRings = useEquippedRingsDispatch();

    return (
        <button
            onClick={() => {
                setVirtualAttributes(
                    new Map([
                        ["Vitality", 0],
                        ["Strength", 30],
                    ] as const),
                );
                setEquippedArmor({
                    slot: "helmet",
                    equippedArmor: {
                        data: getArmorByName(Helmets, "Minotaur Helm"),
                        reinforcementLevel: 0,
                    },
                });
                setEquippedArmor({
                    slot: "chestpiece",
                    equippedArmor: {
                        data: getArmorByName(Chestpieces, "Ironclad Armor"),
                        reinforcementLevel: 0,
                    },
                });
                setEquippedArmor({
                    slot: "gauntlets",
                    equippedArmor: {
                        data: getArmorByName(Gauntlets, "Havel's Gauntlets"),
                        reinforcementLevel: 0,
                    },
                });
                setEquippedArmor({
                    slot: "leggings",
                    equippedArmor: {
                        data: getArmorByName(Leggings, "Havel's Leggings"),
                        reinforcementLevel: 0,
                    },
                });
                setEquippedRings({
                    slot: 0,
                    ring: Rings.find(
                        (ring) => ring.Name === "Gower's Ring of Protection",
                    )!,
                });
            }}
        >
            equip-heavy
        </button>
    );
}

function SetVitalityButton({ value }: { value: number }) {
    const setVirtualAttributes = useVirtualAttributesDispatch();

    return (
        <button onClick={() => setVirtualAttributes(new Map([["Vitality", value]]))}>
            {`vitality-${value}`}
        </button>
    );
}

function FocusAttributeButton({
    attribute,
}: {
    attribute: "Endurance" | "Vitality";
}) {
    const setFocusedAttribute = useFocusedAttributeDispatch();

    return (
        <button onClick={() => setFocusedAttribute(attribute)}>
            {`focus-${attribute}`}
        </button>
    );
}

function renderMiddleColumn() {
    return renderWithProviders(
        <>
            <HeavyLoadButton />
            <SetVitalityButton value={99} />
            <SetVitalityButton value={40} />
            <FocusAttributeButton attribute="Endurance" />
            <FocusAttributeButton attribute="Vitality" />
            <MiddleColumn />
        </>,
    );
}

function staminaRegenElement(): HTMLElement {
    return screen.getByText(/Regen:/) as HTMLElement;
}

function equipLoadValueElement(container: HTMLElement): HTMLElement {
    return container.querySelector("#MaximumEquipLoad p") as HTMLElement;
}

describe("MiddleColumn", () => {
    it("renders the stats, armor, weapon and ring sections", () => {
        renderMiddleColumn();

        expect(screen.getByText("Left Hand")).toBeTruthy();
        expect(screen.getByText("Right Hand")).toBeTruthy();
        expect(screen.getByText("Rings")).toBeTruthy();
        expect(screen.getByLabelText("Two-Handed")).toBeTruthy();
        expect(screen.getByText(/Regen:/)).toBeTruthy();
    });

    it("shows the low equip load regen and colors without equipment", () => {
        const { container } = renderMiddleColumn();

        expect(staminaRegenElement().textContent).toContain("51.9");
        expect(staminaRegenElement().style.color).toContain("var(--contrast)");
        expect(equipLoadValueElement(container).textContent).toContain(
            "(0.0%)",
        );
        expect(equipLoadValueElement(container).style.color).toContain(
            "var(--contrast)",
        );
    });

    it("shows the over-limit regen and colors past 120% equip load", () => {
        const { container } = renderMiddleColumn();

        fireEvent.click(screen.getByText("equip-heavy"));

        expect(staminaRegenElement().textContent).toContain("20.8");
        expect(staminaRegenElement().style.color).toBe("red");
        expect(equipLoadValueElement(container).textContent).toContain(
            "188.6%",
        );
        expect(equipLoadValueElement(container).style.color).toBe("red");
    });

    it("shows the mid-range regen and colors between 30% and 70% equip load", () => {
        const { container } = renderMiddleColumn();

        fireEvent.click(screen.getByText("equip-heavy"));
        fireEvent.click(screen.getByText("vitality-99"));

        expect(staminaRegenElement().textContent).toContain("37.1");
        expect(staminaRegenElement().style.color).toBe("yellow");
        expect(equipLoadValueElement(container).textContent).toContain(
            "60.5%",
        );
        expect(equipLoadValueElement(container).style.color).toContain(
            "var(--contrast)",
        );
    });

    it("shows the high-range regen and colors between 70% and 120% equip load", () => {
        const { container } = renderMiddleColumn();

        fireEvent.click(screen.getByText("equip-heavy"));
        fireEvent.click(screen.getByText("vitality-40"));

        expect(staminaRegenElement().textContent).toContain("31.6");
        expect(staminaRegenElement().style.color).toBe("red");
        expect(equipLoadValueElement(container).textContent).toContain(
            "78.1%",
        );
        expect(equipLoadValueElement(container).style.color).toBe("yellow");
    });

    it("bolds the stamina row when Endurance is focused", () => {
        const { container } = renderMiddleColumn();
        const staminaRow = container.querySelector(
            "#MaximumStamina",
        ) as HTMLElement;
        const equipLoadRow = container.querySelector(
            "#MaximumEquipLoad",
        ) as HTMLElement;

        expect(staminaRow.style.fontWeight).toBe("normal");
        expect(equipLoadRow.style.fontWeight).toBe("normal");

        fireEvent.click(screen.getByText("focus-Endurance"));

        expect(staminaRow.style.fontWeight).toBe("bold");
        expect(equipLoadRow.style.fontWeight).toBe("normal");
    });

    it("bolds the equip load row when Vitality is focused", () => {
        const { container } = renderMiddleColumn();
        const staminaRow = container.querySelector(
            "#MaximumStamina",
        ) as HTMLElement;
        const equipLoadRow = container.querySelector(
            "#MaximumEquipLoad",
        ) as HTMLElement;

        fireEvent.click(screen.getByText("focus-Vitality"));

        expect(staminaRow.style.fontWeight).toBe("normal");
        expect(equipLoadRow.style.fontWeight).toBe("bold");
    });

    it("toggles two-handing", () => {
        renderMiddleColumn();

        const checkbox = screen.getByLabelText(
            "Two-Handed",
        ) as HTMLInputElement;

        expect(checkbox.checked).toBe(false);

        fireEvent.click(checkbox);

        expect(checkbox.checked).toBe(true);
    });
});
