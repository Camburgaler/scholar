import ArmorSet from "@/lib/classes/armorSet";
import EquippedWeapon from "@/lib/classes/equippedWeapon";
import WeaponSlots from "@/lib/classes/weaponSlots";
import { Weapons } from "@/lib/gameData";
import Modifier from "@/lib/interfaces/modifier";
import { Scaling } from "@/lib/interfaces/scaling";
import SlopeIntercept from "@/lib/interfaces/slopeIntercept";
import { ringsActiveEffects } from "@/lib/scripts/equippedRings";
import { calculateStatDisplayValue } from "@/lib/scripts/statCalculation";
import AttackPowerTypeMap from "@/lib/types/attackPowerTypeMap";
import AttributeMap from "@/lib/types/attributeMap";
import {
    createMockInfusion,
    createMockRings,
    createMockWeapon,
    emptyDamages,
} from "@/test/helpers/fixtures";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/scripts/statCalculation", () => ({
    calculateStatDisplayValue: vi.fn(),
}));

vi.mock("@/lib/scripts/equippedRings", () => ({
    ringsActiveEffects: vi.fn(() => []),
}));

describe("EquippedWeapon", () => {
    beforeEach(() => {
        vi.mocked(calculateStatDisplayValue).mockReset();
        vi.mocked(calculateStatDisplayValue).mockReturnValue(10);
        vi.mocked(ringsActiveEffects).mockReset();
        vi.mocked(ringsActiveEffects).mockReturnValue([]);
    });

    describe("initialization", () => {
        it("creates Fists with default state", () => {
            const equippedWeapon = new EquippedWeapon();

            expect(equippedWeapon.id).toBe(
                "00000000-0000-0000-0000-000000000000",
            );
            expect(equippedWeapon.reinforcementLevel).toBe(0);
            expect(equippedWeapon.infusionKey).toBe("Standard");
            expect(equippedWeapon.name).toBe("Fists");
            expect(equippedWeapon.weight).toBe(Weapons[0].Weight);
        });
    });

    describe("static factories", () => {
        describe("fromEquippedWeapon", () => {
            it("creates an independent deep copy", () => {
                const original = EquippedWeapon.fromWeapon(
                    createMockWeapon({
                        Name: "Original",
                        Infusions: [
                            createMockInfusion({ Name: "Standard" }),
                            createMockInfusion({ Name: "Fire" }),
                        ],
                    }),
                );
                original.reinforcementLevel = 7;
                original.infusionKey = "Fire";

                const copy = EquippedWeapon.fromEquippedWeapon(original);
                copy.reinforcementLevel = 10;
                copy.infusionKey = "Standard";

                expect(original.reinforcementLevel).toBe(7);
                expect(original.infusionKey).toBe("Fire");
                expect(copy.reinforcementLevel).toBe(10);
                expect(copy.infusionKey).toBe("Standard");
                expect(copy.name).toBe("Original");

                copy.modifiers.push({
                    Description: "Copy-only",
                    TargetType: "attribute",
                    Target: "health",
                    Method: "additive",
                    Value: 1,
                    SpEffect: "",
                });
                expect(copy.modifiers).toHaveLength(1);
                expect(original.modifiers).toHaveLength(0);
            });

            it("preserves the source id", () => {
                const source = EquippedWeapon.fromWeapon(
                    createMockWeapon({ Name: "Arbitrary" }),
                );
                const copy = EquippedWeapon.fromEquippedWeapon(source);

                expect(copy.id).toBe(source.id);
            });
        });

        describe("copyFrom", () => {
            it("copies all mutable and private state", () => {
                const source = EquippedWeapon.fromWeapon(
                    createMockWeapon({ Name: "Source" }),
                );
                source.reinforcementLevel = 5;
                source.infusionKey = "Fire";

                const target = EquippedWeapon.fromWeapon(
                    createMockWeapon({ Name: "Target" }),
                );
                target.copyFrom(source);

                expect(target.id).toBe(source.id);
                expect(target.name).toBe("Source");
                expect(target.reinforcementLevel).toBe(5);
                expect(target.infusionKey).toBe("Fire");

                source.modifiers.push({
                    Description: "Source-only",
                    TargetType: "attribute",
                    Target: "health",
                    Method: "additive",
                    Value: 1,
                    SpEffect: "",
                });
                expect(target.modifiers).toHaveLength(0);
            });
        });

        describe("fromWeapon", () => {
            it("deep-clones the supplied weapon", () => {
                const original = createMockWeapon({ Name: "Copy" });
                const copy = EquippedWeapon.fromWeapon(original);

                original.Name = "Original";
                original.Infusions[0].BaseDamageScaling = 99;

                expect(copy.name).toBe("Copy");
                expect(copy.infusion.BaseDamageScaling).not.toBe(99);
            });

            it("assigns the Fists zero UUID", () => {
                const fists = EquippedWeapon.fromWeapon(Weapons[0]);
                expect(fists.id).toBe("00000000-0000-0000-0000-000000000000");
            });

            it("assigns the Vanquisher's Seal one UUID", () => {
                const fists = EquippedWeapon.fromWeapon(Weapons[1]);
                expect(fists.id).toBe("00000000-0000-0000-0000-000000000001");
            });

            it("assigns a random UUID to ordinary weapons", () => {
                const weapon = EquippedWeapon.fromWeapon(
                    createMockWeapon({ Name: "Arbitrary" }),
                );
                expect(weapon.id).toMatch(
                    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
                );
            });
        });
    });

    describe("getters", () => {
        it("gets modifiers", () => {
            const modifier: Modifier = {
                Description: "Increases health",
                TargetType: "attribute",
                Target: "health",
                Value: 0.1,
                Method: "multiplicative",
                SpEffect: "",
            };
            const weapon = EquippedWeapon.fromWeapon(
                createMockWeapon({ Modifiers: [modifier] }),
            );

            expect(weapon.modifiers).toEqual([modifier]);
        });

        it("gets infusions, reinforcement limit, requirements, and weight", () => {
            const infusions = [
                createMockInfusion({ Name: "Standard" }),
                createMockInfusion({ Name: "Fire" }),
            ];
            const weapon = EquippedWeapon.fromWeapon(
                createMockWeapon({
                    Infusions: infusions,
                    MaxReinforcementLevel: 7,
                    Weight: 12.25,
                    Requirements: {
                        Strength: 12,
                        Dexterity: 11,
                        Intelligence: 10,
                        Faith: 9,
                    },
                }),
            );

            expect(weapon.infusions).toEqual(infusions);
            expect(weapon.maxReinforcementLevel).toBe(7);
            expect(weapon.requirements.Strength).toBe(12);
            expect(weapon.requirements.Dexterity).toBe(11);
            expect(weapon.weight).toBe(12.25);
        });

        it("gets the infusion selected by infusionKey", () => {
            const standard = createMockInfusion({ Name: "Standard" });
            const fire = createMockInfusion({
                Name: "Fire",
                BaseDamageScaling: 0.75,
            });
            const weapon = EquippedWeapon.fromWeapon(
                createMockWeapon({ Infusions: [standard, fire] }),
            );

            weapon.infusionKey = "Fire";
            expect(weapon.infusion).toStrictEqual(fire);
            expect(weapon.infusion.BaseDamageScaling).toBe(0.75);
        });

        it("gets the reinforcement-specific scaling values", () => {
            const weapon = EquippedWeapon.fromWeapon(createMockWeapon());
            weapon.reinforcementLevel = 1;

            expect(weapon.scaling.PhysicalByStrength).toBe(0.55);
            expect(weapon.scaling.PhysicalByDexterity).toBe(0.55);
        });
    });

    describe("baseDamage", () => {
        it("applies reinforcement, base scaling, and damage rates", () => {
            const weapon = EquippedWeapon.fromWeapon(
                createMockWeapon({
                    Infusions: [
                        createMockInfusion({
                            BaseDamageScaling: 2,
                            DamageRates: {
                                Physical: 0.5,
                                Magic: 0.25,
                                Lightning: 1,
                                Fire: 1,
                                Dark: 1,
                                Poison: 1,
                                Bleed: 1,
                            },
                        }),
                    ],
                }),
            );
            weapon.reinforcementLevel = 3;

            expect(weapon.baseDamage).toEqual({
                Physical: 103,
                Magic: 0,
                Lightning: 0,
                Fire: 0,
                Dark: 0,
                Poison: 0,
                Bleed: 0,
                Petrify: 0,
                Curse: 0,
            });
        });

        it("does not halve physical damage for Standard or Raw", () => {
            for (const infusionKey of ["Standard", "Raw"] as const) {
                const weapon = EquippedWeapon.fromWeapon(
                    createMockWeapon({
                        Infusions: [
                            createMockInfusion({
                                Name: infusionKey,
                                Damages: {
                                    Physical: { Intercept: 100, Slope: 10 },
                                } as AttackPowerTypeMap<SlopeIntercept>,
                                DamageRates: {
                                    Physical: 1,
                                    Magic: 1,
                                    Lightning: 1,
                                    Fire: 1,
                                    Dark: 1,
                                },
                            }),
                        ],
                    }),
                );
                weapon.infusionKey = infusionKey;
                weapon.reinforcementLevel = 2;

                expect(weapon.baseDamage.Physical).toBe(120);
            }
        });

        it("halves physical damage for infusions other than Standard and Raw", () => {
            for (const infusionKey of ["Magic", "Fire", "Enchanted"] as const) {
                const weapon = EquippedWeapon.fromWeapon(
                    createMockWeapon({
                        Infusions: [
                            createMockInfusion({
                                Name: infusionKey,
                                Damages: {
                                    Physical: { Intercept: 100, Slope: 10 },
                                } as AttackPowerTypeMap<SlopeIntercept>,
                                DamageRates: {
                                    Physical: 1,
                                    Magic: 1,
                                    Lightning: 1,
                                    Fire: 1,
                                    Dark: 1,
                                },
                            }),
                        ],
                    }),
                );
                weapon.infusionKey = infusionKey;
                weapon.reinforcementLevel = 2;

                expect(weapon.baseDamage.Physical).toBe(60);
            }
        });

        it("does not halve non-physical damage for other infusions", () => {
            const weapon = EquippedWeapon.fromWeapon(
                createMockWeapon({
                    Infusions: [
                        createMockInfusion({
                            Name: "Magic",
                            Damages: {
                                Physical: { Intercept: 100, Slope: 10 },
                                Magic: { Intercept: 40, Slope: 0 },
                            } as AttackPowerTypeMap<SlopeIntercept>,
                            DamageRates: {
                                Physical: 1,
                                Magic: 1,
                                Lightning: 1,
                                Fire: 1,
                                Dark: 1,
                            },
                        }),
                    ],
                }),
            );
            weapon.infusionKey = "Magic";
            weapon.reinforcementLevel = 2;

            expect(weapon.baseDamage.Physical).toBe(60);
            expect(weapon.baseDamage.Magic).toBe(40);
        });
    });

    describe("scalingDamage", () => {
        it("scales every enabled damage type", () => {
            const weapon = EquippedWeapon.fromWeapon(
                createMockWeapon({
                    Infusions: [
                        createMockInfusion({
                            Damages: {
                                Physical: { Slope: 0, Intercept: 10 },
                                Magic: { Slope: 0, Intercept: 10 },
                                Lightning: { Slope: 0, Intercept: 10 },
                                Fire: { Slope: 0, Intercept: 10 },
                                Dark: { Slope: 0, Intercept: 10 },
                                Bleed: { Slope: 0, Intercept: 10 },
                                Curse: { Slope: 0, Intercept: 10 },
                                Petrify: { Slope: 0, Intercept: 10 },
                                Poison: { Slope: 0, Intercept: 10 },
                            },
                            Scaling: {
                                Level00: {
                                    PhysicalByStrength: 0.5,
                                    PhysicalByDexterity: 0.5,
                                    Bleed: 0.5,
                                    Dark: 0.5,
                                    Fire: 0.5,
                                    Lightning: 0.5,
                                    Magic: 0.5,
                                    Poison: 0.5,
                                },
                            } as Scaling,
                            DamageRates: {
                                Bleed: 1,
                                Curse: 1,
                                Dark: 1,
                                Fire: 1,
                                Lightning: 1,
                                Magic: 1,
                                Petrify: 1,
                                Physical: 1,
                                Poison: 1,
                            },
                        }),
                    ],
                }),
            );
            const armor = new ArmorSet();
            const rings = createMockRings();
            const weapons = new WeaponSlots();

            vi.mocked(calculateStatDisplayValue).mockImplementation(
                (statKey) => {
                    const values: Record<string, number> = {
                        PhysicalAttackPowerByStrength: 20,
                        PhysicalAttackPowerByDexterity: 30,
                        AttackPowerMagic: 40,
                        AttackPowerLightning: 50,
                        AttackPowerFire: 60,
                        AttackPowerDark: 70,
                        AttackPowerPoison: 80,
                        AttackPowerBleed: 90,
                    };
                    return values[statKey] ?? 0;
                },
            );

            const attributes: AttributeMap<number> = {
                Strength: 40,
                Dexterity: 40,
                Intelligence: 40,
                Faith: 40,
            };
            const result = weapon.scalingDamage(
                attributes,
                armor,
                rings,
                weapons,
            );

            expect(result.Physical).toBe(20 * 0.5 + 30 * 0.5);
            expect(result.Magic).toBe(40 * 0.5);
            expect(result.Lightning).toBe(50 * 0.5);
            expect(result.Fire).toBe(60 * 0.5);
            expect(result.Dark).toBe(70 * 0.5);
            expect(result.Poison).toBe(80 * 0.5);
            expect(result.Bleed).toBe(90 * 0.5);
            expect(result.Petrify).toBe(0);
            expect(result.Curse).toBe(0);
        });

        it("adds Intelligence scaling for Enchanted physical damage", () => {
            const enchanted = createMockInfusion({
                Name: "Enchanted",
            });
            enchanted.Scaling.Level00.PhysicalByEnchant = 0.5;
            const weapon = EquippedWeapon.fromWeapon(
                createMockWeapon({ Infusions: [enchanted] }),
            );
            weapon.infusionKey = "Enchanted";
            vi.mocked(calculateStatDisplayValue).mockImplementation(
                (statKey) => (statKey === "AttackPowerMagic" ? 20 : 0),
            );

            const result = weapon.scalingDamage(
                {
                    Strength: 6,
                    Dexterity: 6,
                    Faith: 6,
                    Intelligence: 6,
                    Vigor: 6,
                    Vitality: 6,
                    Adaptability: 6,
                    Attunement: 6,
                    Endurance: 6,
                } as AttributeMap<number>,
                new ArmorSet(),
                createMockRings(),
                new WeaponSlots(),
            );

            expect(result.Physical).toBe(10);
        });

        it("skips scaling for damage types with zero base damage", () => {
            const weapon = EquippedWeapon.fromWeapon(
                createMockWeapon({
                    Infusions: [
                        createMockInfusion({
                            Damages: {
                                Magic: { Intercept: 100, Slope: 0 },
                            } as AttackPowerTypeMap<SlopeIntercept>,
                            DamageRates: {
                                Magic: 1,
                            } as AttackPowerTypeMap<number>,
                        }),
                    ],
                }),
            );

            weapon.scalingDamage(
                {} as AttributeMap<number>,
                new ArmorSet(),
                createMockRings(),
                new WeaponSlots(),
            );

            expect(calculateStatDisplayValue).toHaveBeenCalledTimes(1);
            expect(calculateStatDisplayValue).not.toHaveBeenCalledWith(
                "PhysicalAttackPowerByStrength",
                expect.anything(),
                expect.anything(),
                expect.anything(),
                expect.anything(),
            );
        });

        it("skips the magic scaling pass for weapons without magic base damage", () => {
            const weapon = EquippedWeapon.fromWeapon(
                createMockWeapon({
                    Infusions: [
                        createMockInfusion({
                            Damages: {
                                Physical: { Intercept: 100, Slope: 0 },
                            } as AttackPowerTypeMap<SlopeIntercept>,
                            DamageRates: {
                                Physical: 1,
                            } as AttackPowerTypeMap<number>,
                        }),
                    ],
                }),
            );

            const damages = weapon.scalingDamage(
                {} as AttributeMap<number>,
                new ArmorSet(),
                createMockRings(),
                new WeaponSlots(),
            );

            expect(damages.Magic).toBe(0);
        });
    });

    describe("totalDamage", () => {
        it("adds scaling damage to base damage", () => {
            const weapon = EquippedWeapon.fromWeapon(createMockWeapon());
            const base = emptyDamages();
            base.Physical = 100;
            base.Magic = 50;
            const scaling = emptyDamages();
            scaling.Physical = 25;
            scaling.Magic = 10;

            vi.spyOn(weapon, "baseDamage", "get").mockReturnValue(base);
            vi.spyOn(weapon, "scalingDamage").mockReturnValue(scaling);

            const result = weapon.totalDamage(
                new WeaponSlots(),
                {} as AttributeMap<number>,
                new ArmorSet(),
                createMockRings(),
            );

            expect(result.Physical).toBe(125);
            expect(result.Magic).toBe(60);
            expect(result.Dark).toBe(0);
        });

        it("calls scalingDamage with all supplied equipment state", () => {
            const weapon = EquippedWeapon.fromWeapon(createMockWeapon());
            const weapons = new WeaponSlots();
            const attributes = { Strength: 40 } as AttributeMap<number>;
            const armor = new ArmorSet();
            const rings = createMockRings();
            const scalingSpy = vi
                .spyOn(weapon, "scalingDamage")
                .mockReturnValue(emptyDamages());

            weapon.totalDamage(weapons, attributes, armor, rings);

            expect(scalingSpy).toHaveBeenCalledWith(
                attributes,
                armor,
                rings,
                weapons,
            );
        });
    });
});
