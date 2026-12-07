import { describe, expect, it } from "vitest";
import {
    mapDisplayKeyToArmorDefenseField,
    mapDisplayKeyToStatMapKey,
} from "@/lib/types/statDisplayKey";
import { StatMapKeys } from "@/lib/types/statMap";

describe("mapDisplayKeyToStatMapKey", () => {
    it.each([
        ["Defense", "Defense"],
        ["DefenseStrike", "Defense"],
        ["DefenseSlash", "Defense"],
        ["DefenseThrust", "Defense"],
        ["AbsorptionMagic", "AbsorptionMagic"],
        ["AbsorptionFire", "AbsorptionFire"],
        ["AbsorptionLightning", "AbsorptionLightning"],
        ["AbsorptionDark", "AbsorptionDark"],
        ["MaximumHP", "MaximumHP"],
        ["Poise", "Poise"],
        ["Agility", "Agility"],
    ] as const)(
        "maps %s to %s",
        (displayKey, expectedStatMapKey) => {
            expect(mapDisplayKeyToStatMapKey(displayKey)).toBe(
                expectedStatMapKey,
            );
        },
    );

    it("maps every stat map key to itself", () => {
        StatMapKeys.forEach((statMapKey) => {
            expect(mapDisplayKeyToStatMapKey(statMapKey)).toBe(statMapKey);
        });
    });
});

describe("mapDisplayKeyToArmorDefenseField", () => {
    it.each([
        ["DefenseStrike", "Strike"],
        ["DefenseSlash", "Slash"],
        ["DefenseThrust", "Thrust"],
        ["Defense", "Standard"],
        ["AbsorptionMagic", "Magic"],
        ["AbsorptionFire", "Fire"],
        ["AbsorptionLightning", "Lightning"],
        ["AbsorptionDark", "Dark"],
    ] as const)(
        "maps %s to the %s defense field",
        (displayKey, expectedField) => {
            expect(mapDisplayKeyToArmorDefenseField(displayKey)).toBe(
                expectedField,
            );
        },
    );

    it.each([
        "MaximumHP",
        "Poise",
        "Agility",
        "ResistancePoison",
    ] as const)(
        "throws for %s which has no armor defense field",
        (displayKey) => {
            expect(() =>
                mapDisplayKeyToArmorDefenseField(displayKey),
            ).toThrowError(
                `StatDisplayKey ${displayKey} does not have a corresponding armor defense field.`,
            );
        },
    );
});
