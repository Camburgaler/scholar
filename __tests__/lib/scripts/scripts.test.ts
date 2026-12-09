import EquippedWeapon from "@/lib/classes/equippedWeapon";
import { Chestpieces, Classes, Spells } from "@/lib/gameData";
import type Armor from "@/lib/interfaces/armor";
import { filterArmor, getArmorByName } from "@/lib/scripts/armor";
import { getClassByName } from "@/lib/scripts/class";
import { getSpellByName } from "@/lib/scripts/spell";
import { getWeaponById, getWeaponByName } from "@/lib/scripts/weapon";
import AttributeMap from "@/lib/types/attributeMap";
import { describe, expect, it } from "vitest";

function makeAttributes(overrides?: Partial<AttributeMap<number>>): AttributeMap<number> {
    return {
        Vigor: 0,
        Endurance: 0,
        Vitality: 0,
        Adaptability: 0,
        Strength: 0,
        Dexterity: 0,
        Intelligence: 0,
        Faith: 0,
        Attunement: 0,
        ...overrides,
    };
}

describe("weapon scripts", () => {
    it("gets a weapon by name", () => {
        expect(getWeaponByName("Dagger").Name).toBe("Dagger");
    });

    it("gets an equipped weapon by id", () => {
        const equipped = EquippedWeapon.fromWeapon(getWeaponByName("Dagger"));

        expect(getWeaponById([equipped], equipped.id)).toBe(equipped);
    });
});

describe("spell scripts", () => {
    it("gets a spell by name", () => {
        expect(getSpellByName(Spells[0].Name)).toBe(Spells[0]);
    });

    it("returns none for an unknown spell", () => {
        expect(getSpellByName("Not A Spell")).toBe("none");
    });
});

describe("armor scripts", () => {
    it("gets an armor piece by name", () => {
        expect(getArmorByName(Chestpieces, "Pate's Armor").Name).toBe(
            "Pate's Armor",
        );
    });

    it("falls back to the first armor piece for an unknown name", () => {
        expect(getArmorByName(Chestpieces, "Not Armor")).toBe(Chestpieces[0]);
    });

    it("keeps every armor piece when all requirements are met", () => {
        const filtered = filterArmor(
            Chestpieces,
            makeAttributes({ Strength: 99 }),
        );

        expect(filtered.length).toBeGreaterThan(100);
        expect(filtered.some((armor) => armor.Name === "Ironclad Armor")).toBe(
            true,
        );
    });

    it("excludes armor pieces whose requirements are not met", () => {
        const filtered = filterArmor(Chestpieces, makeAttributes());

        expect(
            filtered.some((armor) => armor.Name === "Ironclad Armor"),
        ).toBe(false);
        expect(filtered.length).toBeLessThan(Chestpieces.length);
    });

    function makeArmor(
        name: string,
        requirements: Partial<AttributeMap<number>>,
    ): Armor {
        return {
            Name: name,
            Requirements: {
                Strength: 0,
                Dexterity: 0,
                Intelligence: 0,
                Faith: 0,
                ...requirements,
            },
        } as Armor;
    }

    it.each([
        ["Strength", { Strength: 20 }],
        ["Dexterity", { Dexterity: 20 }],
        ["Intelligence", { Intelligence: 20 }],
        ["Faith", { Faith: 20 }],
    ] as const)(
        "excludes pieces that fail only the %s requirement",
        (requirement, requirements) => {
            const armorList = [
                makeArmor(`Needs ${requirement}`, requirements),
                makeArmor("Needs Nothing", {}),
            ];

            expect(
                filterArmor(armorList, makeAttributes({ [requirement]: 10 }))
                    .map((armor) => armor.Name),
            ).toEqual(["Needs Nothing"]);
        },
    );
});

describe("class scripts", () => {
    it("gets a class by name", () => {
        const knight = Classes.find((candidate) => candidate.Name === "Knight")!;

        expect(getClassByName("Knight")).toBe(knight);
    });

    it("returns undefined for an unknown class", () => {
        expect(getClassByName("Not A Class")).toBeUndefined();
    });
});
