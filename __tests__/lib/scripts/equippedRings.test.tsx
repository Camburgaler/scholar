import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import EquippedRings from "@/lib/interfaces/equippedRings";
import Modifier from "@/lib/interfaces/modifier";
import Ring from "@/lib/interfaces/ring";
import ModifierDisplay from "@/lib/components/characterInfo/rightColumn/modifierDisplay";
import {
    ringsActiveEffects,
    ringsAttributeModifiers,
    ringsModifierDisplays,
    ringsWeight,
} from "@/lib/scripts/equippedRings";
import { createMockRings } from "@/test/helpers/fixtures";

function makeModifier(overrides: Partial<Modifier> = {}): Modifier {
    return {
        Description: "Raises a stat",
        TargetType: "stat",
        Target: "Max HP",
        Method: "additive",
        Value: 50,
        SpEffect: "",
        ...overrides,
    };
}

function makeRing(
    modifiers: Modifier[] = [],
    itemDiscovery = 0,
    name = "Test Ring",
): Ring {
    return {
        Name: name,
        Modifiers: modifiers,
        Weight: 1.5,
        ItemDiscovery: itemDiscovery,
        Durability: 100,
        RepairCost: 0,
    };
}

function makeRings(...slotRings: Ring[]): EquippedRings {
    return {
        0: slotRings[0],
        1: slotRings[1],
        2: slotRings[2],
        3: slotRings[3],
    };
}

describe("ringsActiveEffects", () => {
    it("concatenates the modifiers of all four ring slots", () => {
        const first = makeModifier({ Description: "First" });
        const second = makeModifier({ Description: "Second" });
        const third = makeModifier({ Description: "Third" });
        const rings = makeRings(
            makeRing([first, second]),
            makeRing([]),
            makeRing([third]),
            makeRing([]),
        );

        expect(ringsActiveEffects(rings)).toEqual([first, second, third]);
    });

    it("returns an empty array when no rings have modifiers", () => {
        expect(ringsActiveEffects(createMockRings())).toEqual([]);
    });
});

describe("ringsAttributeModifiers", () => {
    it("sums attribute modifiers targeting the given attribute", () => {
        const rings = makeRings(
            makeRing([
                makeModifier({
                    TargetType: "attribute",
                    Target: "Vigor",
                    Value: 3,
                }),
                makeModifier({
                    TargetType: "attribute",
                    Target: "Vigor",
                    Value: 2,
                }),
                makeModifier({
                    TargetType: "attribute",
                    Target: "Endurance",
                    Value: 100,
                }),
                makeModifier({ TargetType: "stat", Target: "Vigor", Value: 100 }),
            ]),
            makeRing([
                makeModifier({
                    TargetType: "attribute",
                    Target: "Vigor",
                    Value: 5,
                }),
            ]),
            makeRing(),
            makeRing(),
        );

        expect(ringsAttributeModifiers(rings, "Vigor")).toBe(10);
        expect(ringsAttributeModifiers(rings, "Endurance")).toBe(100);
        expect(ringsAttributeModifiers(rings, "Strength")).toBe(0);
    });
});

describe("ringsWeight", () => {
    it("sums the weight of all four ring slots", () => {
        const rings = makeRings(
            makeRing(),
            makeRing(),
            makeRing(),
            makeRing(),
        );

        expect(ringsWeight(rings)).toBe(6);
    });
});

describe("ringsModifierDisplays", () => {
    it("renders a display for every ring modifier", () => {
        const rings = makeRings(
            makeRing(
                [
                    makeModifier({ Description: "First effect" }),
                    makeModifier({ Description: "Second effect" }),
                ],
                0,
                "Ring of Giants",
            ),
            makeRing([makeModifier({ Description: "Third effect" })]),
            makeRing([makeModifier({ Description: "Fourth effect" })]),
            makeRing([makeModifier({ Description: "Fifth effect" })]),
        );

        const { container } = render(
            <div>{ringsModifierDisplays(rings)}</div>,
        );
        const paragraphs = container.querySelectorAll("p");

        expect(paragraphs).toHaveLength(5);
        expect(paragraphs[0].textContent).toBe("First effect (Ring of Giants)");
        expect(paragraphs[1].textContent).toBe("Second effect (Ring of Giants)");
        expect(paragraphs[2].textContent).toBe("Third effect (Test Ring)");
        expect(paragraphs[3].textContent).toBe("Fourth effect (Test Ring)");
        expect(paragraphs[4].textContent).toBe("Fifth effect (Test Ring)");
    });

    it("renders item discovery bonuses for rings that provide them", () => {
        const rings = makeRings(
            makeRing([], 3, "Covetous Gold Serpent Ring"),
            makeRing([], 1, "Covetous Copper Serpent Ring"),
            makeRing([], 5, "Covetous Silver Serpent Ring"),
            makeRing([], 2, "Watchdragon Parma"),
        );

        const { container } = render(
            <div>{ringsModifierDisplays(rings)}</div>,
        );
        const paragraphs = Array.from(container.querySelectorAll("p"));

        expect(paragraphs).toHaveLength(4);
        expect(paragraphs[0].textContent).toBe(
            "Increase Item Discovery by 3 (Covetous Gold Serpent Ring)",
        );
        expect(paragraphs[1].textContent).toBe(
            "Increase Item Discovery by 1 (Covetous Copper Serpent Ring)",
        );
        expect(paragraphs[2].textContent).toBe(
            "Increase Item Discovery by 5 (Covetous Silver Serpent Ring)",
        );
        expect(paragraphs[3].textContent).toBe(
            "Increase Item Discovery by 2 (Watchdragon Parma)",
        );
    });

    it("alternates the row background between odd and even rows", () => {
        const rings = makeRings(
            makeRing([
                makeModifier({ Description: "First" }),
                makeModifier({ Description: "Second" }),
            ]),
            makeRing(),
            makeRing(),
            makeRing(),
        );

        const { container } = render(
            <div>{ringsModifierDisplays(rings)}</div>,
        );
        const paragraphs = container.querySelectorAll("p");

        expect(paragraphs[0].getAttribute("style")).toContain(
            "var(--secondary)",
        );
        expect(paragraphs[1].getAttribute("style")).toContain(
            "var(--primary)",
        );
    });

    it("renders nothing for rings without modifiers or item discovery", () => {
        const { container } = render(
            <div>{ringsModifierDisplays(createMockRings())}</div>,
        );

        expect(container.querySelectorAll("p")).toHaveLength(0);
    });

    it("returns one display per modifier and discovery bonus with alternating rows", () => {
        const rings = makeRings(
            makeRing([makeModifier({ Description: "One" })], 1, "Ring A"),
            makeRing([makeModifier({ Description: "Two" })], 2, "Ring B"),
            makeRing([makeModifier({ Description: "Three" })], 3, "Ring C"),
            makeRing([makeModifier({ Description: "Four" })], 4, "Ring D"),
        );

        const displays = ringsModifierDisplays(rings);

        expect(displays).toHaveLength(8);
        for (const display of displays) {
            expect(display.type.name).toBe("ModifierDisplay");
        }
        expect(displays.map((display) => display.props.isOddRow)).toEqual([
            true,
            false,
            true,
            false,
            true,
            false,
            true,
            false,
        ]);
        expect(displays[1].props.description).toBe(
            "Increase Item Discovery by 1",
        );
        expect(displays[3].props.description).toBe(
            "Increase Item Discovery by 2",
        );
        expect(displays[5].props.description).toBe(
            "Increase Item Discovery by 3",
        );
        expect(displays[7].props.description).toBe(
            "Increase Item Discovery by 4",
        );
        expect(displays[0].props.equipmentName).toBe("Ring A");
        expect(displays[7].props.equipmentName).toBe("Ring D");
    });
});

describe("ModifierDisplay", () => {
    it("renders the description with the equipment name", () => {
        const { getByText } = render(
            <ModifierDisplay
                description="Raises Max HP"
                equipmentName="Third Dragon Ring"
                isOddRow={true}
            />,
        );

        expect(getByText("Raises Max HP (Third Dragon Ring)")).toBeTruthy();
    });

    it("uses the secondary background for odd rows and the primary background otherwise", () => {
        const odd = render(
            <ModifierDisplay
                description="Odd"
                equipmentName="Ring"
                isOddRow={true}
            />,
        );
        expect(odd.getByText("Odd (Ring)").getAttribute("style")).toContain(
            "var(--secondary)",
        );
        odd.unmount();

        const even = render(
            <ModifierDisplay description="Even" equipmentName="Ring" />,
        );
        expect(even.getByText("Even (Ring)").getAttribute("style")).toContain(
            "var(--primary)",
        );
    });
});
