import { describe, expect, it } from "vitest";
import ArmorSet from "@/lib/classes/armorSet";
import { BaseStats } from "@/lib/gameData";
import type SlopeIntercept from "@/lib/interfaces/slopeIntercept";
import DefenseMap from "@/lib/types/defenseMap";
import WeaponSlots from "@/lib/classes/weaponSlots";
import EquippedRings from "@/lib/interfaces/equippedRings";
import Ring from "@/lib/interfaces/ring";
import Modifier from "@/lib/interfaces/modifier";
import type Armor from "@/lib/interfaces/armor";
import AttributeMap from "@/lib/types/attributeMap";
import { createMockArmor, createMockWeapon } from "@/test/helpers/fixtures";
import {
    calculateStatDisplayValue,
    calculateStatFromAttributes,
} from "@/lib/scripts/statCalculation";

function baseAttributes(
    overrides: Partial<AttributeMap<number>> = {},
): AttributeMap<number> {
    return {
        Vigor: 10,
        Endurance: 10,
        Vitality: 10,
        Attunement: 10,
        Strength: 10,
        Dexterity: 10,
        Intelligence: 10,
        Faith: 10,
        Adaptability: 10,
        ...overrides,
    };
}

function makeArmorSet(
    overrides: Partial<Armor> = {},
    slots: ("helmet" | "chestpiece" | "gauntlets" | "leggings")[] = [
        "helmet",
        "chestpiece",
        "gauntlets",
        "leggings",
    ],
): ArmorSet {
    const armorSet = new ArmorSet();

    slots.forEach((slot) => {
        armorSet[slot] = {
            data: createMockArmor(overrides),
            reinforcementLevel: 0,
        };
    });

    return armorSet;
}

function makeRing(
    modifiers: Modifier[] = [],
    itemDiscovery = 0,
): Ring {
    return {
        Name: "Test Ring",
        Modifiers: modifiers,
        Weight: 1,
        ItemDiscovery: itemDiscovery,
        Durability: 100,
        RepairCost: 0,
    };
}

function makeRings(
    modifiersPerSlot: Modifier[][] = [[], [], [], []],
): EquippedRings {
    return {
        0: makeRing(modifiersPerSlot[0]),
        1: makeRing(modifiersPerSlot[1]),
        2: makeRing(modifiersPerSlot[2]),
        3: makeRing(modifiersPerSlot[3]),
    };
}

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

function makeWeaponSlots(modifiers: Modifier[] = []): WeaponSlots {
    return WeaponSlots.fromWeapons(
        createMockWeapon({ Modifiers: modifiers }),
        createMockWeapon(),
        createMockWeapon(),
        createMockWeapon(),
        createMockWeapon(),
        createMockWeapon(),
    );
}

// Hardcoded copy of the physical defense curve; mutating the source data
// must change these expected values for the mutants to be detected.
const PHYSICAL_DEFENSE_CURVE: [number, number][] = [
    [0, 0],
    [20, 17],
    [24, 20],
    [28, 22],
    [32, 25],
    [36, 27],
    [40, 30],
    [44, 31],
    [48, 32],
    [52, 33],
    [56, 34],
    [60, 35],
    [64, 36],
    [68, 37],
    [72, 39],
    [76, 40],
    [80, 41],
    [84, 43],
    [88, 45],
    [92, 47],
    [96, 49],
    [100, 52],
    [104, 54],
    [108, 56],
    [112, 58],
    [116, 60],
    [120, 63],
    [124, 65],
    [128, 68],
    [132, 71],
    [136, 74],
    [140, 77],
    [144, 80],
    [148, 83],
    [152, 86],
    [156, 89],
    [160, 92],
    [164, 93],
    [168, 95],
    [172, 97],
    [176, 99],
    [180, 101],
    [184, 102],
    [188, 104],
    [192, 106],
    [196, 108],
    [200, 110],
    [212, 111],
    [224, 112],
    [232, 113],
    [244, 114],
    [248, 115],
    [256, 116],
    [260, 117],
    [264, 118],
    [268, 119],
    [272, 120],
    [276, 121],
    [280, 122],
    [284, 123],
    [292, 125],
    [296, 126],
    [300, 128],
    [304, 129],
    [308, 131],
    [312, 132],
    [316, 134],
];

function attributesWithDefenseScore(score: number): AttributeMap<number> {
    return baseAttributes({
        Endurance: Math.min(score, 99),
        Vitality: Math.min(Math.max(score - 99, 0), 99),
        Strength: Math.min(Math.max(score - 198, 0), 99),
        Dexterity: Math.max(score - 297, 0),
    });
}

describe("calculateStatFromAttributes", () => {
    describe("stats scaled by attribute curves", () => {
        it.each([
            ["MaximumHP", 500 + 20 * 8 + 300],
            ["MaximumStamina", 80 + 20],
            ["MaximumEquipLoad", 38.5 + 15],
            ["SpellSlotCount", 0 + 1],
            ["PhysicalAttackPowerByStrength", 49 + 8],
            ["AttackPowerMagic", 49 + 4],
            ["AttackPowerLightning", 49 + 8],
            ["AbsorptionMagic", 0 + 60],
            ["AbsorptionLightning", 0 + 60],
        ] as const)(
            "adds every effective attribute curve for %s",
            (statId, expected) => {
                expect(
                    calculateStatFromAttributes(statId, baseAttributes()),
                ).toBe(expected);
            },
        );

        it("ignores attributes that do not affect the stat", () => {
            const attributes = baseAttributes({ Vigor: 99 });

            expect(
                calculateStatFromAttributes("MaximumStamina", attributes),
            ).toBe(100);
        });
    });

    describe("Poise", () => {
        it("uses the lesser of Adaptability and Endurance", () => {
            expect(
                calculateStatFromAttributes(
                    "Poise",
                    baseAttributes({ Adaptability: 40, Endurance: 20 }),
                ),
            ).toBe(6);
            expect(
                calculateStatFromAttributes(
                    "Poise",
                    baseAttributes({ Adaptability: 20, Endurance: 40 }),
                ),
            ).toBe(6);
        });

        it("applies the 0.3, 0.2 and 0.1 tiers", () => {
            expect(
                calculateStatFromAttributes(
                    "Poise",
                    baseAttributes({ Adaptability: 60, Endurance: 60 }),
                ),
            ).toBe(14);
            expect(
                calculateStatFromAttributes(
                    "Poise",
                    baseAttributes({ Adaptability: 100, Endurance: 100 }),
                ),
            ).toBe(18);
        });

        it("rounds to two decimal places", () => {
            expect(
                calculateStatFromAttributes(
                    "Poise",
                    baseAttributes({ Adaptability: 33, Endurance: 33 }),
                ),
            ).toBe(9.6);
        });

        it("adds nothing for negative attribute values", () => {
            expect(
                calculateStatFromAttributes(
                    "Poise",
                    baseAttributes({ Adaptability: -5, Endurance: -5 }),
                ),
            ).toBe(0);
        });
    });

    describe("SpellCastingSpeed", () => {
        it("increases by 2 below 115", () => {
            expect(
                calculateStatFromAttributes(
                    "SpellCastingSpeed",
                    baseAttributes({
                        Attunement: 20,
                        Faith: 0,
                        Intelligence: 0,
                    }),
                ),
            ).toBe(55);
        });

        it("combines Attunement, Faith and Intelligence contributions", () => {
            expect(
                calculateStatFromAttributes(
                    "SpellCastingSpeed",
                    baseAttributes({
                        Attunement: 10,
                        Faith: 8,
                        Intelligence: 4,
                    }),
                ),
            ).toBe(51);
        });

        it("reaches the post-126 tier at maximum casting attributes", () => {
            expect(
                calculateStatFromAttributes(
                    "SpellCastingSpeed",
                    baseAttributes({
                        Attunement: 99,
                        Faith: 99,
                        Intelligence: 99,
                    }),
                ),
            ).toBe(176);
        });

        it("increases by 1 between 115 and 126 and by 0.5 afterwards", () => {
            expect(
                calculateStatFromAttributes(
                    "SpellCastingSpeed",
                    baseAttributes({
                        Attunement: 140,
                        Faith: 0,
                        Intelligence: 0,
                    }),
                ),
            ).toBe(162);
        });

        it("steps by 1 in the middle tier between 116 and 126", () => {
            expect(
                calculateStatFromAttributes("SpellCastingSpeed", {
                    Attunement: 126,
                    Faith: 0,
                    Intelligence: 0,
                } as AttributeMap<number>),
            ).toBe(156);
        });

        it("rounds a fractional contribution up to a whole increment", () => {
            expect(
                calculateStatFromAttributes("SpellCastingSpeed", {
                    Attunement: 1,
                    Faith: 0,
                    Intelligence: 0,
                } as AttributeMap<number>),
            ).toBe(37);
        });

        it("stays at the base value without any contribution", () => {
            expect(
                calculateStatFromAttributes(
                    "SpellCastingSpeed",
                    baseAttributes({
                        Attunement: 0,
                        Faith: 0,
                        Intelligence: 0,
                    }),
                ),
            ).toBe(35);
        });
    });

    describe("Agility", () => {
        it("is capped at 120 when both Adaptability and Attunement are 99", () => {
            expect(
                calculateStatFromAttributes(
                    "Agility",
                    baseAttributes({ Adaptability: 99, Attunement: 99 }),
                ),
            ).toBe(120);
        });

        it("uses the linear curve up to a combined value of 120", () => {
            expect(
                calculateStatFromAttributes(
                    "Agility",
                    baseAttributes({ Adaptability: 6, Attunement: 6 }),
                ),
            ).toBe(86);
            expect(
                calculateStatFromAttributes(
                    "Agility",
                    baseAttributes({ Adaptability: 30, Attunement: 30 }),
                ),
            ).toBe(110);
        });

        it("applies the 120 cap only when both Adaptability and Attunement are 99", () => {
            expect(
                calculateStatFromAttributes(
                    "Agility",
                    baseAttributes({ Attunement: 50, Adaptability: 99 }),
                ),
            ).toBe(118);
        });

        it("uses the flattening curve above a combined value of 120", () => {
            expect(
                calculateStatFromAttributes(
                    "Agility",
                    baseAttributes({ Adaptability: 40, Attunement: 99 }),
                ),
            ).toBe(113);
        });
    });

    describe("AttackPowerFire", () => {
        it("scales with the average of Intelligence and Faith", () => {
            expect(
                calculateStatFromAttributes(
                    "AttackPowerFire",
                    baseAttributes({ Intelligence: 2, Faith: 2 }),
                ),
            ).toBe(54);
            expect(
                calculateStatFromAttributes(
                    "AttackPowerFire",
                    baseAttributes({ Intelligence: 99, Faith: 1 }),
                ),
            ).toBe(162);
            expect(
                calculateStatFromAttributes(
                    "AttackPowerFire",
                    baseAttributes({ Intelligence: 0, Faith: 0 }),
                ),
            ).toBe(50);
        });
    });

    describe("AttackPowerDark", () => {
        it("scales with the lowest of Intelligence and Faith", () => {
            expect(
                calculateStatFromAttributes(
                    "AttackPowerDark",
                    baseAttributes({ Intelligence: 10, Faith: 20 }),
                ),
            ).toBe(72);
            expect(
                calculateStatFromAttributes(
                    "AttackPowerDark",
                    baseAttributes({ Intelligence: 99, Faith: 99 }),
                ),
            ).toBe(200);
            expect(
                calculateStatFromAttributes(
                    "AttackPowerDark",
                    baseAttributes({ Intelligence: 0, Faith: 99 }),
                ),
            ).toBe(46);
        });
    });

    describe("AttackPowerPoison", () => {
        it("scales with 3 times Dexterity plus Adaptability", () => {
            expect(
                calculateStatFromAttributes(
                    "AttackPowerPoison",
                    baseAttributes({ Dexterity: 3, Adaptability: 2 }),
                ),
            ).toBe(51);
            expect(
                calculateStatFromAttributes(
                    "AttackPowerPoison",
                    baseAttributes({ Dexterity: 40, Adaptability: 10 }),
                ),
            ).toBe(135);
            expect(
                calculateStatFromAttributes(
                    "AttackPowerPoison",
                    baseAttributes({ Dexterity: 0, Adaptability: 0 }),
                ),
            ).toBe(50);
        });

        it("falls back to zero for a score below the first breakpoint", () => {
            expect(
                calculateStatFromAttributes(
                    "AttackPowerPoison",
                    baseAttributes({ Dexterity: -1, Adaptability: 0 }),
                ),
            ).toBe(50);
        });
    });

    describe("AttackPowerBleed", () => {
        it("scales with 3 times Dexterity plus Faith", () => {
            expect(
                calculateStatFromAttributes(
                    "AttackPowerBleed",
                    baseAttributes({ Dexterity: 2, Faith: 2 }),
                ),
            ).toBe(51);
            expect(
                calculateStatFromAttributes(
                    "AttackPowerBleed",
                    baseAttributes({ Dexterity: -1, Faith: 0 }),
                ),
            ).toBe(50);
        });
    });

    describe("Defense", () => {
        it("scales with the sum of Endurance, Vitality, Strength and Dexterity", () => {
            expect(
                calculateStatFromAttributes(
                    "Defense",
                    baseAttributes({
                        Endurance: 40,
                        Vitality: 40,
                        Strength: 10,
                        Dexterity: 10,
                    }),
                ),
            ).toBe(102);
            expect(
                calculateStatFromAttributes(
                    "Defense",
                    baseAttributes({
                        Endurance: 50,
                        Vitality: 50,
                        Strength: 50,
                        Dexterity: 50,
                    }),
                ),
            ).toBe(160);
        });

        it("falls back to zero for a score below the first breakpoint", () => {
            expect(
                calculateStatFromAttributes(
                    "Defense",
                    baseAttributes({
                        Endurance: -10,
                        Vitality: 0,
                        Strength: 0,
                        Dexterity: 0,
                    }),
                ),
            ).toBe(50);
        });

        it.each(PHYSICAL_DEFENSE_CURVE)(
            "adds %i physical defense at an attribute score of %i",
            (score, curveValue) => {
                expect(
                    calculateStatFromAttributes(
                        "Defense",
                        attributesWithDefenseScore(score),
                    ),
                ).toBe(BaseStats.Defense + curveValue);
            },
        );
    });

    describe("Absorption", () => {
        it("scales AbsorptionFire on the sum even when Faith is the lower attribute", () => {
            expect(
                calculateStatFromAttributes(
                    "AbsorptionFire",
                    baseAttributes({ Intelligence: 30, Faith: 10 }),
                ),
            ).toBe(140);
        });
        it("scales AbsorptionFire with the sum of Intelligence and Faith", () => {
            expect(
                calculateStatFromAttributes(
                    "AbsorptionFire",
                    baseAttributes({ Intelligence: 10, Faith: 10 }),
                ),
            ).toBe(60);
            expect(
                calculateStatFromAttributes(
                    "AbsorptionFire",
                    baseAttributes({ Intelligence: 0, Faith: 0 }),
                ),
            ).toBe(0);
            expect(
                calculateStatFromAttributes(
                    "AbsorptionFire",
                    baseAttributes({ Intelligence: -50, Faith: 0 }),
                ),
            ).toBe(0);
        });

        it("scales AbsorptionDark with the lowest of Intelligence and Faith", () => {
            expect(
                calculateStatFromAttributes(
                    "AbsorptionDark",
                    baseAttributes({ Intelligence: 5, Faith: 9 }),
                ),
            ).toBe(30);
            expect(
                calculateStatFromAttributes(
                    "AbsorptionDark",
                    baseAttributes({ Intelligence: 99, Faith: 99 }),
                ),
            ).toBe(200);
            expect(
                calculateStatFromAttributes(
                    "AbsorptionDark",
                    baseAttributes({ Intelligence: -1, Faith: 9 }),
                ),
            ).toBe(0);
        });
    });

    describe("Resistances", () => {
        it("scales ResistanceBleed with Adaptability and Faith", () => {
            const attributes = (adaptability: number, faith: number) =>
                baseAttributes({ Adaptability: adaptability, Faith: faith });

            expect(
                calculateStatFromAttributes("ResistanceBleed", attributes(20, 20)),
            ).toBe(140);
            expect(
                calculateStatFromAttributes("ResistanceBleed", attributes(13, 0)),
            ).toBe(60);
            expect(
                calculateStatFromAttributes("ResistanceBleed", attributes(40, 40)),
            ).toBe(160);
            expect(
                calculateStatFromAttributes("ResistanceBleed", attributes(99, 99)),
            ).toBe(199.5);
            expect(
                calculateStatFromAttributes(
                    "ResistanceBleed",
                    attributes(1, -100),
                ),
            ).toBe(0);
        });

        it("scales ResistancePoison with Adaptability and Vitality", () => {
            expect(
                calculateStatFromAttributes(
                    "ResistancePoison",
                    baseAttributes({ Adaptability: 20, Vitality: 20 }),
                ),
            ).toBe(140);
            expect(
                calculateStatFromAttributes(
                    "ResistancePoison",
                    baseAttributes({ Adaptability: 99, Vitality: 99 }),
                ),
            ).toBe(199.5);
        });

        it("scales ResistancePetrify with Adaptability and Vigor", () => {
            expect(
                calculateStatFromAttributes(
                    "ResistancePetrify",
                    baseAttributes({ Adaptability: 40, Vigor: 40 }),
                ),
            ).toBe(160);
        });

        it("scales ResistanceCurse with Adaptability and Attunement", () => {
            expect(
                calculateStatFromAttributes(
                    "ResistanceCurse",
                    baseAttributes({ Adaptability: 20, Attunement: 20 }),
                ),
            ).toBe(140);
        });
    });
});

describe("calculateStatDisplayValue", () => {
    it("returns the attribute value for stats without armor or effects", () => {
        expect(
            calculateStatDisplayValue(
                "MaximumHP",
                baseAttributes(),
                makeArmorSet(),
                makeRings(),
                makeWeaponSlots(),
            ),
        ).toBe(960);
    });

    it("leaves the physical Defense display value untouched by armor", () => {
        expect(
            calculateStatDisplayValue(
                "Defense",
                baseAttributes(),
                makeArmorSet(),
                makeRings(),
                makeWeaponSlots(),
            ),
        ).toBe(80);
    });

    it.each([
        "DefenseStrike",
        "DefenseSlash",
        "DefenseThrust",
    ] as const)(
        "adds the armor %s contribution to the attribute defense",
        (displayKey) => {
            expect(
                calculateStatDisplayValue(
                    displayKey,
                    baseAttributes(),
                    makeArmorSet(),
                    makeRings(),
                    makeWeaponSlots(),
                ),
            ).toBe(720);
        },
    );

    it("adds the armor defense contribution to absorption stats", () => {
        expect(
            calculateStatDisplayValue(
                "AbsorptionMagic",
                baseAttributes(),
                makeArmorSet(),
                makeRings(),
                makeWeaponSlots(),
            ),
        ).toBe(260);
    });

    it("adds the armor resistance contribution to resistance stats", () => {
        const armorSet = makeArmorSet({
            Resistances: {
                Poison: { Intercept: 5, Slope: 0 },
                Bleed: { Intercept: 0, Slope: 0 },
                Petrify: { Intercept: 0, Slope: 0 },
                Curse: { Intercept: 0, Slope: 0 },
            },
        });

        expect(
            calculateStatDisplayValue(
                "ResistancePoison",
                baseAttributes(),
                armorSet,
                makeRings(),
                makeWeaponSlots(),
            ),
        ).toBe(80);
    });

    it("applies additive stat effects from armor", () => {
        const armorSet = makeArmorSet({
            Modifiers: [
                makeModifier({ TargetType: "stat", Method: "additive" }),
            ],
        }, ["helmet"]);

        expect(
            calculateStatDisplayValue(
                "MaximumHP",
                baseAttributes(),
                armorSet,
                makeRings(),
                makeWeaponSlots(),
            ),
        ).toBe(1010);
    });

    it("applies multiplicative stat effects from armor", () => {
        const armorSet = makeArmorSet({
            Modifiers: [
                makeModifier({ TargetType: "stat", Method: "multiplicative", Value: 0.1 }),
            ],
        }, ["helmet"]);

        expect(
            calculateStatDisplayValue(
                "MaximumHP",
                baseAttributes(),
                armorSet,
                makeRings(),
                makeWeaponSlots(),
            ),
        ).toBeCloseTo(1056);
    });

    it("ignores stat effects with unsupported methods", () => {
        const armorSet = makeArmorSet({
            Modifiers: [
                makeModifier({ TargetType: "stat", Method: "toggle" }),
            ],
        }, ["helmet"]);

        expect(
            calculateStatDisplayValue(
                "MaximumHP",
                baseAttributes(),
                armorSet,
                makeRings(),
                makeWeaponSlots(),
            ),
        ).toBe(960);
    });

    it("ignores stat effects targeting unknown stats", () => {
        const armorSet = makeArmorSet({
            Modifiers: [
                makeModifier({ Target: "Unknown Stat" }),
            ],
        }, ["helmet"]);

        expect(
            calculateStatDisplayValue(
                "MaximumHP",
                baseAttributes(),
                armorSet,
                makeRings(),
                makeWeaponSlots(),
            ),
        ).toBe(960);
    });

    it("ignores effects that do not target stats", () => {
        const armorSet = makeArmorSet({
            Modifiers: [
                makeModifier({ TargetType: "attribute", Target: "Vigor" }),
            ],
        }, ["helmet"]);

        expect(
            calculateStatDisplayValue(
                "MaximumHP",
                baseAttributes(),
                armorSet,
                makeRings(),
                makeWeaponSlots(),
            ),
        ).toBe(960);
    });

    it("applies stat effects from rings", () => {
        const rings = makeRings([
            [
                makeModifier({
                    Target: "Attunement Slots",
                    Method: "additive",
                    Value: 1,
                }),
            ],
        ]);

        expect(
            calculateStatDisplayValue(
                "SpellSlotCount",
                baseAttributes(),
                makeArmorSet(),
                rings,
                makeWeaponSlots(),
            ),
        ).toBe(2);
    });

    it("applies stat effects from equipped weapons", () => {
        const weaponSlots = makeWeaponSlots([
            makeModifier({
                Target: "Bleed Damage",
                Method: "additive",
                Value: 7,
            }),
        ]);

        expect(
            calculateStatDisplayValue(
                "AttackPowerBleed",
                baseAttributes(),
                makeArmorSet(),
                makeRings(),
                weaponSlots,
            ),
        ).toBe(64);
    });

    describe("special effects", () => {
        const specialModifier = (
            method: Modifier["Method"],
            value: number,
        ) =>
            makeModifier({
                TargetType: "special",
                Target: "All Physical Defense",
                Method: method,
                Value: value,
            });

        it("applies additive special effects to physical defense display stats", () => {
            const rings = makeRings([[specialModifier("additive", 10)]]);

            (["DefenseStrike", "DefenseSlash", "DefenseThrust"] as const).forEach(
                (displayKey) => {
                    expect(
                        calculateStatDisplayValue(
                            displayKey,
                            baseAttributes(),
                            makeArmorSet(),
                            rings,
                            makeWeaponSlots(),
                        ),
                    ).toBe(730);
                },
            );
        });

        it("applies multiplicative special effects to physical defense display stats", () => {
            const rings = makeRings([
                [specialModifier("multiplicative", 0.5)],
            ]);

            expect(
                calculateStatDisplayValue(
                    "DefenseStrike",
                    baseAttributes(),
                    makeArmorSet(),
                    rings,
                    makeWeaponSlots(),
                ),
            ).toBe(1080);
        });

        it("ignores special effects with unsupported methods", () => {
            const rings = makeRings([[specialModifier("toggle", 10)]]);

            expect(
                calculateStatDisplayValue(
                    "DefenseStrike",
                    baseAttributes(),
                    makeArmorSet(),
                    rings,
                    makeWeaponSlots(),
                ),
            ).toBe(720);
        });

        it("ignores special effects on non-physical-defense display stats", () => {
            const rings = makeRings([[specialModifier("additive", 10)]]);

            expect(
                calculateStatDisplayValue(
                    "Defense",
                    baseAttributes(),
                    makeArmorSet(),
                    rings,
                    makeWeaponSlots(),
                ),
            ).toBe(80);
            expect(
                calculateStatDisplayValue(
                    "AbsorptionMagic",
                    baseAttributes(),
                    makeArmorSet(),
                    rings,
                    makeWeaponSlots(),
                ),
            ).toBe(260);
        });

        it("ignores special effects with unknown targets", () => {
            const rings = makeRings([
                [
                    makeModifier({
                        TargetType: "special",
                        Target: "Unknown Special",
                        Method: "additive",
                        Value: 10,
                    }),
                ],
            ]);

            expect(
                calculateStatDisplayValue(
                    "DefenseStrike",
                    baseAttributes(),
                    makeArmorSet(),
                    rings,
                    makeWeaponSlots(),
                ),
            ).toBe(720);
        });
    });

    it("adds armor poise to the Poise stat", () => {
        expect(
            calculateStatDisplayValue(
                "Poise",
                baseAttributes({ Adaptability: 40, Endurance: 20 }),
                makeArmorSet({ Poise: 10 }),
                makeRings(),
                makeWeaponSlots(),
            ),
        ).toBe(46);
    });

    it("inverts spell cast time modifiers for the SpellCastingSpeed stat", () => {
        const rings = makeRings([
            [
                makeModifier({
                    Target: "Spell Cast Time",
                    Method: "multiplicative",
                    Value: -0.2,
                }),
                makeModifier({
                    Target: "Spell Cast Time",
                    Method: "additive",
                    Value: 10,
                }),
            ],
        ]);

        expect(
            calculateStatDisplayValue(
                "SpellCastingSpeed",
                baseAttributes({
                    Attunement: 20,
                    Faith: 0,
                    Intelligence: 0,
                }),
                makeArmorSet(),
                rings,
                makeWeaponSlots(),
            ),
        ).toBeCloseTo(54);
    });

    describe("physical defense display switch", () => {
        function makeSplitArmorSet(): ArmorSet {
            const armorSet = new ArmorSet();

            for (const slot of [
                "helmet",
                "chestpiece",
                "gauntlets",
                "leggings",
            ] as const) {
                armorSet[slot] = {
                    data: createMockArmor({
                        Defenses: {
                            Strike: { Intercept: 10, Slope: 0 },
                            Slash: { Intercept: 30, Slope: 0 },
                            Thrust: { Intercept: 20, Slope: 0 },
                        } as DefenseMap<SlopeIntercept>,
                        DefenseScalingPhysical: 0,
                    }),
                    reinforcementLevel: 0,
                };
            }

            return armorSet;
        }

        it("uses strike defense for the DefenseStrike display", () => {
            expect(
                calculateStatDisplayValue(
                    "DefenseStrike",
                    baseAttributes(),
                    makeSplitArmorSet(),
                    makeRings(),
                    makeWeaponSlots(),
                ),
            ).toBe(40);
        });

        it("uses slash defense for the DefenseSlash display", () => {
            expect(
                calculateStatDisplayValue(
                    "DefenseSlash",
                    baseAttributes(),
                    makeSplitArmorSet(),
                    makeRings(),
                    makeWeaponSlots(),
                ),
            ).toBe(120);
        });

        it("uses thrust defense for the DefenseThrust display", () => {
            expect(
                calculateStatDisplayValue(
                    "DefenseThrust",
                    baseAttributes(),
                    makeSplitArmorSet(),
                    makeRings(),
                    makeWeaponSlots(),
                ),
            ).toBe(80);
        });
    });

    it("ignores non-stat effects even when their target maps to a stat", () => {
        const armorSet = makeArmorSet();
        armorSet.helmet.data.Modifiers = [
            makeModifier({ TargetType: "attribute", Target: "Max HP" }),
        ];

        expect(
            calculateStatDisplayValue(
                "MaximumHP",
                baseAttributes(),
                armorSet,
                makeRings(),
                makeWeaponSlots(),
            ),
        ).toBe(960);
    });

    it("ignores stat-targeted effects in the special effects pass", () => {
        const rings = makeRings([
            [makeModifier({ Target: "All Physical Defense", Value: 5 })],
        ]);

        expect(
            calculateStatDisplayValue(
                "DefenseStrike",
                baseAttributes(),
                makeArmorSet(),
                rings,
                makeWeaponSlots(),
            ),
        ).toBe(720);
    });
});
