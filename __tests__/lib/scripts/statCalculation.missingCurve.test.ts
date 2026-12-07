import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/gameData", async (importOriginal) => {
    const actual = await importOriginal<
        typeof import("@/lib/gameData")
    >();

    return {
        ...actual,
        StatCalculationDetails: {
            ...actual.StatCalculationDetails,
            Vitality: {
                ...actual.StatCalculationDetails.Vitality,
                MaximumEquipLoad: undefined,
            },
        },
    };
});

import { calculateStatFromAttributes } from "@/lib/scripts/statCalculation";
import AttributeMap from "@/lib/types/attributeMap";

describe("calculateStatFromAttributes with a missing stat curve", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("skips attributes without a calculation curve and logs an error", () => {
        const errorSpy = vi
            .spyOn(console, "error")
            .mockImplementation(() => {});
        const attributes: AttributeMap<number> = {
            Vigor: 10,
            Endurance: 10,
            Vitality: 10,
            Attunement: 10,
            Strength: 10,
            Dexterity: 10,
            Intelligence: 10,
            Faith: 10,
            Adaptability: 10,
        };

        expect(
            calculateStatFromAttributes("MaximumEquipLoad", attributes),
        ).toBe(38.5);
        expect(errorSpy).toHaveBeenCalledWith(
            "Stat MaximumEquipLoad does not have a calculation curve for attribute Vitality",
        );
    });
});
