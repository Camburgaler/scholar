import type { WeaponEquipSlot } from "@/lib/classes/weaponSlots";
import WeaponSlots, { WeaponEquipSlots } from "@/lib/classes/weaponSlots";
import type Modifier from "@/lib/interfaces/modifier";
import {
    createMockEquippedWeapon,
    createMockWeapon,
} from "@/test/helpers/fixtures";
import type { UUID } from "crypto";
import { describe, expect, it } from "vitest";

describe("WeaponSlots", () => {
    describe("initialization", () => {
        it("creates six default Fists slots", () => {
            const slots = new WeaponSlots();

            expect(slots.leftPrimary.name).toBe("Fists");
            expect(slots.leftSecondary.name).toBe("Fists");
            expect(slots.leftTertiary.name).toBe("Fists");
            expect(slots.rightPrimary.name).toBe("Fists");
            expect(slots.rightSecondary.name).toBe("Fists");
            expect(slots.rightTertiary.name).toBe("Fists");
        });

        it("exports every supported equip slot in hand order", () => {
            expect(WeaponEquipSlots).toEqual([
                "leftPrimary",
                "leftSecondary",
                "leftTertiary",
                "rightPrimary",
                "rightSecondary",
                "rightTertiary",
            ]);
        });
    });

    describe("static factories", () => {
        it("creates slots from another WeaponSlots", () => {
            const source = new WeaponSlots();
            source.leftPrimary.reinforcementLevel = 3;
            source.rightTertiary.reinforcementLevel = 7;

            const copy = WeaponSlots.fromWeaponSlots(source);

            expect(copy.leftPrimary).not.toBe(source.leftPrimary);
            expect(copy.leftPrimary.weight).toBe(source.leftPrimary.weight);
            expect(copy.leftPrimary).toStrictEqual(source.leftPrimary);
            expect(copy.leftSecondary).toStrictEqual(source.leftSecondary);
            expect(copy.leftTertiary).toStrictEqual(source.leftTertiary);
            expect(copy.rightPrimary).toStrictEqual(source.rightPrimary);
            expect(copy.rightSecondary).toStrictEqual(source.rightSecondary);
            expect(copy.rightTertiary).toStrictEqual(source.rightTertiary);
        });

        it("creates slots from six EquippedWeapons", () => {
            const weapons = [
                createMockEquippedWeapon("LP"),
                createMockEquippedWeapon("LS"),
                createMockEquippedWeapon("LT"),
                createMockEquippedWeapon("RP"),
                createMockEquippedWeapon("RS"),
                createMockEquippedWeapon("RT"),
            ];

            const slots = WeaponSlots.fromEquippedWeapons(
                weapons[0],
                weapons[1],
                weapons[2],
                weapons[3],
                weapons[4],
                weapons[5],
            );

            expect(slots.leftPrimary).toStrictEqual(weapons[0]);
            expect(slots.leftSecondary).toStrictEqual(weapons[1]);
            expect(slots.leftTertiary).toStrictEqual(weapons[2]);
            expect(slots.rightPrimary).toStrictEqual(weapons[3]);
            expect(slots.rightSecondary).toStrictEqual(weapons[4]);
            expect(slots.rightTertiary).toStrictEqual(weapons[5]);
        });

        it("creates independent EquippedWeapons from six Weapons", () => {
            const weapons = [
                createMockWeapon({ Name: "LP", Weight: 1 }),
                createMockWeapon({ Name: "LS", Weight: 2 }),
                createMockWeapon({ Name: "LT", Weight: 3 }),
                createMockWeapon({ Name: "RP", Weight: 4 }),
                createMockWeapon({ Name: "RS", Weight: 5 }),
                createMockWeapon({ Name: "RT", Weight: 6 }),
            ];

            const slots = WeaponSlots.fromWeapons(
                weapons[0],
                weapons[1],
                weapons[2],
                weapons[3],
                weapons[4],
                weapons[5],
            );

            expect(slots.leftPrimary.name).toBe("LP");
            expect(slots.leftSecondary.name).toBe("LS");
            expect(slots.leftTertiary.name).toBe("LT");
            expect(slots.rightPrimary.name).toBe("RP");
            expect(slots.rightSecondary.name).toBe("RS");
            expect(slots.rightTertiary.name).toBe("RT");

            weapons[0].Name = "Changed";
            weapons[0].Weight = 99;
            expect(slots.leftPrimary.name).toBe("LP");
            expect(slots.leftPrimary.weight).toBe(1);
        });
    });

    describe("getters and setters", () => {
        it("calculates total weight across all six slots", () => {
            const slots = new WeaponSlots();
            slots.leftPrimary = createMockEquippedWeapon("LP", 1);
            slots.leftSecondary = createMockEquippedWeapon("LS", 2);
            slots.leftTertiary = createMockEquippedWeapon("LT", 3);
            slots.rightPrimary = createMockEquippedWeapon("RP", 4);
            slots.rightSecondary = createMockEquippedWeapon("RS", 5);
            slots.rightTertiary = createMockEquippedWeapon("RT", 6);

            expect(slots.weight).toBe(21);
        });

        it("copies every slot", () => {
            const source = new WeaponSlots();
            source.leftPrimary = createMockEquippedWeapon("Source LP", 2);
            source.leftSecondary = createMockEquippedWeapon("Source LS", 3);
            source.leftTertiary = createMockEquippedWeapon("Source LT", 4);
            source.rightPrimary = createMockEquippedWeapon("Source RP", 5);
            source.rightSecondary = createMockEquippedWeapon("Source RS", 6);
            source.rightTertiary = createMockEquippedWeapon("Source RT", 7);

            const target = new WeaponSlots();
            target.copyFrom(source);

            expect(target.leftPrimary.name).toBe(source.leftPrimary.name);
            expect(target.leftSecondary.name).toBe(source.leftSecondary.name);
            expect(target.leftTertiary.name).toBe(source.leftTertiary.name);
            expect(target.rightPrimary.name).toBe(source.rightPrimary.name);
            expect(target.rightSecondary.name).toBe(source.rightSecondary.name);
            expect(target.rightTertiary.name).toBe(source.rightTertiary.name);
        });

        it("gets each EquippedWeapon for every supported slot", () => {
            const slots = new WeaponSlots();
            for (const slot of WeaponEquipSlots) {
                const weapon = createMockEquippedWeapon(slot);
                slots.setWeapon(slot, weapon);
                expect(slots.getWeapon(slot)).toStrictEqual(weapon);
            }
        });

        it("sets an EquippedWeapon in a named slot", () => {
            const slots = new WeaponSlots();
            const weapon = createMockEquippedWeapon("Greatsword", 8);

            slots.setWeapon("rightPrimary", weapon);

            expect(slots.rightPrimary).toStrictEqual(weapon);
        });

        it("throws for an unknown slot name", () => {
            const slots = new WeaponSlots();

            expect(() =>
                slots.setWeapon(
                    "helmet" as WeaponEquipSlot,
                    createMockEquippedWeapon("Invalid"),
                ),
            ).toThrow("ArmorSet field helmet is not a member");
        });
    });

    describe("modifier displays", () => {
        it("returns no displays when no weapons have modifiers", () => {
            expect(new WeaponSlots().modifierDisplays).toEqual([]);
        });

        it("creates displays in slot and modifier order with alternating rows", () => {
            const firstModifier: Modifier = {
                Description: "First effect",
                TargetType: "attribute",
                Target: "health",
                Value: 1,
                Method: "additive",
                SpEffect: "",
            };
            const secondModifier: Modifier = {
                Description: "Second effect",
                TargetType: "stat",
                Target: "stamina",
                Value: 2,
                Method: "multiplicative",
                SpEffect: "",
            };
            const thirdModifier: Modifier = {
                Description: "Third effect",
                TargetType: "attribute",
                Target: "mana",
                Value: 3,
                Method: "additive",
                SpEffect: "",
            };
            const fourthModifier: Modifier = {
                Description: "Fourth effect",
                TargetType: "stat",
                Target: "strength",
                Value: 4,
                Method: "additive",
                SpEffect: "",
            };
            const fifthModifier: Modifier = {
                Description: "Fifth effect",
                TargetType: "attribute",
                Target: "dexterity",
                Value: 5,
                Method: "additive",
                SpEffect: "",
            };
            const sixthModifier: Modifier = {
                Description: "Sixth effect",
                TargetType: "stat",
                Target: "intelligence",
                Value: 6,
                Method: "additive",
                SpEffect: "",
            };

            const slots = new WeaponSlots();
            slots.leftPrimary = createMockEquippedWeapon("Left sword", 1, [
                firstModifier,
            ]);
            slots.leftSecondary = createMockEquippedWeapon("Left axe", 1, [
                secondModifier,
            ]);
            slots.leftTertiary = createMockEquippedWeapon("Left shield", 1, [
                thirdModifier,
            ]);
            slots.rightPrimary = createMockEquippedWeapon("Right sword", 1, [
                fourthModifier,
            ]);
            slots.rightSecondary = createMockEquippedWeapon("Right axe", 1, [
                fifthModifier,
            ]);
            slots.rightTertiary = createMockEquippedWeapon("Right shield", 1, [
                sixthModifier,
            ]);

            const displays = slots.modifierDisplays;

            expect(displays).toHaveLength(6);
            expect(displays[0].type.name).toBe("ModifierDisplay");
            expect(displays[0].props).toEqual({
                description: "First effect",
                equipmentName: "Left sword",
                isOddRow: true,
            });
            expect(displays[1].props).toEqual({
                description: "Second effect",
                equipmentName: "Left axe",
                isOddRow: false,
            });
            expect(displays[2].props).toEqual({
                description: "Third effect",
                equipmentName: "Left shield",
                isOddRow: true,
            });
            expect(displays[3].props).toEqual({
                description: "Fourth effect",
                equipmentName: "Right sword",
                isOddRow: false,
            });
            expect(displays[4].props).toEqual({
                description: "Fifth effect",
                equipmentName: "Right axe",
                isOddRow: true,
            });
            expect(displays[5].props).toEqual({
                description: "Sixth effect",
                equipmentName: "Right shield",
                isOddRow: false,
            });
        });

        it("toggling row parity is based on number of modifiers, not slot count", () => {
            const modifier: Modifier = {
                Description: "Effect",
                TargetType: "special",
                Target: "power",
                Value: 1,
                Method: "toggle",
                SpEffect: "",
            };
            const slots = new WeaponSlots();
            slots.leftPrimary = createMockEquippedWeapon("One", 1, [
                modifier,
                modifier,
            ]);
            slots.leftSecondary = createMockEquippedWeapon("Two", 1, [
                modifier,
            ]);

            const rows = slots.modifierDisplays.map(
                (display) => display.props.isOddRow,
            );

            expect(rows).toEqual([true, false, true]);
        });

        it("keeps alternating rows across multiple rightTertiary modifiers", () => {
            const modifier: Modifier = {
                Description: "Effect",
                TargetType: "special",
                Target: "power",
                Value: 1,
                Method: "toggle",
                SpEffect: "",
            };
            const slots = new WeaponSlots();
            slots.rightTertiary = createMockEquippedWeapon("Right shield", 1, [
                modifier,
                modifier,
            ]);

            const rows = slots.modifierDisplays.map(
                (display) => display.props.isOddRow,
            );

            expect(rows).toEqual([true, false]);
        });
    });

    describe("active effects", () => {
        it("returns modifiers from all slots in slot and modifier order", () => {
            const firstModifier: Modifier = {
                Description: "First",
                TargetType: "attribute",
                Target: "health",
                Value: 1,
                Method: "additive",
                SpEffect: "",
            };
            const secondModifier: Modifier = {
                Description: "Second",
                TargetType: "attribute",
                Target: "stamina",
                Value: 2,
                Method: "additive",
                SpEffect: "",
            };
            const thirdModifier: Modifier = {
                Description: "Third",
                TargetType: "attribute",
                Target: "equipLoad",
                Value: 3,
                Method: "additive",
                SpEffect: "",
            };
            const fourthModifier: Modifier = {
                Description: "Fourth",
                TargetType: "attribute",
                Target: "poise",
                Value: 4,
                Method: "additive",
                SpEffect: "",
            };
            const fifthModifier: Modifier = {
                Description: "Fifth",
                TargetType: "attribute",
                Target: "itemDiscovery",
                Value: 5,
                Method: "additive",
                SpEffect: "",
            };
            const sixthModifier: Modifier = {
                Description: "Sixth",
                TargetType: "attribute",
                Target: "slots",
                Value: 6,
                Method: "additive",
                SpEffect: "",
            };

            const slots = new WeaponSlots();
            slots.leftPrimary = createMockEquippedWeapon("LP", 1, [
                firstModifier,
            ]);
            slots.leftSecondary = createMockEquippedWeapon("LS", 2, [
                secondModifier,
            ]);
            slots.leftTertiary = createMockEquippedWeapon("LT", 3, [
                thirdModifier,
            ]);
            slots.rightPrimary = createMockEquippedWeapon("RP", 4, [
                fourthModifier,
            ]);
            slots.rightSecondary = createMockEquippedWeapon("RS", 5, [
                fifthModifier,
            ]);
            slots.rightTertiary = createMockEquippedWeapon("RT", 6, [
                sixthModifier,
            ]);

            expect(slots.activeEffects.length).toBe(6);
            expect(slots.activeEffects).toEqual([
                firstModifier,
                secondModifier,
                thirdModifier,
                fourthModifier,
                fifthModifier,
                sixthModifier,
            ]);
        });

        it("returns an empty array when no active modifiers exist", () => {
            expect(new WeaponSlots().activeEffects).toEqual([]);
        });
    });

    describe("getSlotById", () => {
        it("returns the matching slot for every equipped weapon", () => {
            const slots = new WeaponSlots();
            const weapons = {
                leftPrimary: createMockEquippedWeapon("LP"),
                leftSecondary: createMockEquippedWeapon("LS"),
                leftTertiary: createMockEquippedWeapon("LT"),
                rightPrimary: createMockEquippedWeapon("RP"),
                rightSecondary: createMockEquippedWeapon("RS"),
                rightTertiary: createMockEquippedWeapon("RT"),
            };

            for (const slot of WeaponEquipSlots) {
                slots[slot] = weapons[slot];
                expect(slots.getSlotById(weapons[slot].id)).toBe(slot);
            }
        });

        it("returns undefined when no slot has the UUID", () => {
            const slots = new WeaponSlots();
            const unknownId = "ffffffff-ffff-ffff-ffff-ffffffffffff" as UUID;

            expect(slots.getSlotById(unknownId)).toBeUndefined();
        });
    });
});
