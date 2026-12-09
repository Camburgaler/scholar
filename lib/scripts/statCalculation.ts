import ArmorSet from "@/lib/classes/armorSet";
import WeaponSlots from "@/lib/classes/weaponSlots";
import ABSORPTION_STAT_CURVE from "@/lib/data/AbsorptionStatCurve.json";
import ATTACK_STAT_CURVE from "@/lib/data/AttackStatCurve.json";
import PHYSICAL_DEFENSE_CURVE from "@/lib/data/PhysicalDefenseCurve.json";
import {
    AttributeToStatMap,
    BaseStats,
    StatCalculationDetails,
} from "@/lib/gameData";
import EquippedRings from "@/lib/interfaces/equippedRings";
import { ringsActiveEffects } from "@/lib/scripts/equippedRings";
import AttributeMap, { AttributeMapKey } from "@/lib/types/attributeMap";
import { ResistanceMapKey } from "@/lib/types/resistanceMap";
import {
    mapDisplayKeyToArmorDefenseField,
    mapDisplayKeyToStatMapKey,
    StatDisplayKey,
} from "@/lib/types/statDisplayKey";
import {
    ModifierTargetToStatMapKey,
    StatIsDefenseOrResistance,
    StatMapKey,
} from "@/lib/types/statMap";

/**
 * calculatePoise will calculate the Poise stat
 * @param adaptability - The Adaptability attribute value
 * @param endurance - The Endurance attribute value
 * @return The amount to add to the base value for Poise
 */
function calculatePoise(adaptability: number, endurance: number): number {
    let effectiveAttributeValue = adaptability;
    let poise = 0;

    // The effective attribute for poise is the lesser between adaptability and endurance
    // Both attributes yield the same effective value when equal
    // Stryker disable next-line EqualityOperator
    if (endurance < adaptability) {
        effectiveAttributeValue = endurance;
    }

    //  Poise is increased by 0.3 per level until level 30, then 0.2 until level 50 and 0.1 per level thereafter
    // The tier contributes nothing at its boundary, so relaxations are equivalent
    // Stryker disable next-line EqualityOperator
    if (effectiveAttributeValue >= 0) {
        poise += Math.min(30, effectiveAttributeValue) * 0.3;
    }
    // Stryker disable next-line EqualityOperator
    if (effectiveAttributeValue > 30) {
        poise += Math.min(20, effectiveAttributeValue - 30) * 0.2;
    }
    // Stryker disable next-line EqualityOperator
    if (effectiveAttributeValue > 50) {
        poise += (effectiveAttributeValue - 50) * 0.1;
    }

    // Round to two decimal places
    poise = Math.round(poise * 100) / 100;
    return poise;
}

/**
 * calculateCastingSpeed will calculate the Spell Casting Speed stat
 * @param attunement - The Attunement attribute value
 * @param faith - The Faith attribute value
 * @param intelligence - The Intelligence attribute value
 * @return The amount to add to the base value for Spell Casting Speed
 */
function calculateCastingSpeed(
    attunement: number,
    faith: number,
    intelligence: number,
): number {
    // Casting Speed increases by 2 until it is 115.
    // Casting speed will increase for every 2 points in Attunement, or 4 points in Faith or Intelligence.
    // Between 115 and 126 Casting Speed rises by 1 for same amount as above.
    // From 126 it needs two times more than above to rise by 1.

    let castingSpeed = 0;
    const attributeContribution = attunement / 2 + faith / 4 + intelligence / 4;

    for (let i = 0; i < attributeContribution; i++) {
        // Casting speed only holds even values here, so 115 is unreachable
        // Stryker disable next-line EqualityOperator
        if (castingSpeed < 115) {
            castingSpeed += 2;
        } else if (castingSpeed < 126) {
            castingSpeed += 1;
        } else {
            castingSpeed += 0.5;
        }
    }

    // Remove decimal
    castingSpeed = Math.floor(castingSpeed);
    return castingSpeed;
}

/**
 * calculateAgility will calculate the Agility stat
 * @param adaptability - The Adaptability attribute value
 * @param attunement - The Attunement attribute value
 * @return The amount to add to the base value for Agility
 */
function calculateAgility(adaptability: number, attunement: number): number {
    // Agility is hard capped at 120

    // Agility is calculated as follows:
    // When Attunement plus 3 * Adaptability is less than or equal to 120, Agility is equal to 80 + ((Attunement + (3 * Adaptability)) / 4)
    // When Attunement plus 3 * Adaptability is greater than 120, Agility is equal to 110 + ((Attunement + (3 * Adaptability) - 120) / 28)

    // Final Agility values are rounded down
    // If Agility is calculated to be less than 85, it is set to a value of 85 regardless
    // If Attunement and Adaptability are both at 99, Agility is set to a value of 120

    if (attunement === 99 && adaptability === 99) {
        return 120 - BaseStats.Agility;
    }

    const baseValue = BaseStats.Agility;
    let agility = 0;

    // Both branches produce 110 at a combined value of 120
    // Stryker disable next-line EqualityOperator
    if (attunement + 3 * adaptability <= 120) {
        agility = 80 + Math.floor((attunement + 3 * adaptability) / 4);
    } else {
        agility = 110 + Math.floor((attunement + 3 * adaptability - 120) / 28);
    }

    return Math.max(0, agility - baseValue);
}

/**
 * calculateFireAttackPower will calculate the Fire Attack Power stat
 * @param intelligence The Intelligence attribute value
 * @param faith The Faith attribute value
 * @returns The amount to add to the base value for Fire Attack Power
 */
function calculateFireAttackPower(intelligence: number, faith: number): number {
    // Increases once (according to the stat curve below) with any 2 points in Intelligence and Faith

    const statCurve: number[] = [
        // Score of 0 is 0
        0,
        // 1 increases by 0
        0,
        // 2 increases by 4
        4,
        // 3 increases by 2
        6,
        // 4 increases by 3
        9,
        // 5-7 increase by 2
        11, 13, 15,
        // 8 increases by 3
        18,
        // 9-10 increase by 2
        20, 22,
        // 11-20 alternate between between 4 and 5
        26, 31, 35, 40, 44, 49, 53, 58, 62, 67,
        // 21-30 increase by 3
        70, 73, 76, 79, 82, 85, 88, 91, 94, 97,
        // 31-40 increase in a repeating pattern of 0, 1, 1, 1, 1
        97, 98, 99, 100, 101, 101, 102, 103, 104, 105,
        // 41-50 increase in a repeating pattern of 0, 1, 1, 1
        105, 106, 107, 108, 108, 109, 110, 111, 111, 112,
        // 51-60 increase in a repeating pattern of 0, 1, 1, 1, 1
        112, 113, 114, 115, 116, 116, 117, 118, 119, 120,
        // 61-70 increase in a repeating pattern of 0, 1, 1, 1
        120, 121, 122, 123, 123, 124, 125, 126, 126, 127,
        // 71-80 increase in a repeating pattern of 0, 1, 1, 1, 1
        127, 128, 129, 130, 131, 131, 132, 133, 134, 135,
        // 81-90 increase in a repeating pattern of 0, 1, 1, 1
        135, 136, 137, 138, 138, 139, 140, 141, 141, 142,
        // 91 increases by 0
        142,
        // 92-99 increase by 1
        143, 144, 145, 146, 147, 148, 149, 150,
    ];
    const attributeScore = Math.floor((intelligence + faith) / 2);

    return statCurve[attributeScore];
}

/**
 * calculateDarkAttackPower will calculate the Dark Attack Power stat
 * @param intelligence The Intelligence attribute value
 * @param faith The Faith attribute value
 * @returns The amount to add to the base value for Dark Attack Power
 */
function calculateDarkAttackPower(intelligence: number, faith: number): number {
    // Scales with the lowest of Intelligence and Faith according to the stat curve below

    const statCurve: number[] = [
        // Attribute score of 0 is 0
        0,
        // 1-2 increase by 4
        4, 8,
        // 3 increases by 2
        10,
        // 4 increases by 3
        13,
        // 5-7 increase by 2
        15, 17, 19,
        // 8 increases by 3
        22,
        // 9-10 increase by 2
        24, 26,
        // 11-30 alternate between between 4 and 5
        30, 35, 39, 44, 48, 53, 57, 62, 66, 71, 75, 80, 84, 89, 93, 98, 102,
        107, 111, 116,
        // 31-40 increase in a repeating pattern of 0, 1, 1, 1, 1
        116, 117, 118, 119, 120, 120, 121, 122, 123, 124,
        // 41-50 increase in a repeating pattern of 0, 1, 1, 1
        124, 125, 126, 127, 127, 128, 129, 130, 130, 131,
        // 51-60 increase in a repeating pattern of 0, 1, 1, 1, 1
        131, 132, 133, 134, 135, 135, 136, 137, 138, 139,
        // 61-70 increase in a pattern of 0, 0, 1, 0, 0, 1, 0, 1, 0, 0
        139, 139, 140, 140, 140, 141, 141, 142, 142, 142,
        // 71-80 increase in a pattern of 0, 0, 1, 0, 1, 0, 1, 0, 1, 0
        142, 142, 143, 143, 144, 144, 144, 145, 145, 146,
        // 81-90 increase in a repeating pattern of 0, 0, 1, 0, 1
        146, 146, 147, 147, 148, 148, 148, 149, 149, 150,
        // 91-99 increase by a pattern of 0, 0, 1, 0, 1, 0, 1, 0, 1
        150, 150, 151, 151, 152, 152, 153, 153, 154,
    ];

    const attributeScore = Math.min(intelligence, faith);

    return statCurve[attributeScore];
}

/**
 * calculateCommonAttackPower will calculate the Attack Power stat
 * @param primary The Primary attribute value
 * @param secondary The Secondary attribute value
 * @returns The amount to add to the base value for Attack Power
 */
function calculateCommonAttackPower(
    primary: number,
    secondary: number,
): number {
    // For Poison, every point of Dexterity gives 3 points, every point of Adaptability gives 1 point
    // For Bleed, every point of Dexterity gives 3 points, every point of Faith gives 1 point
    // The points are summed and checked against the common stat curve

    const attributeScore = primary * 3 + secondary;

    return (
        ATTACK_STAT_CURVE.findLast(
            (mapping) => mapping.breakpoint <= attributeScore,
        )?.value ?? 0
    );
}

/**
 * calculatePhysicalDefense will calculate the Physical Defense stat
 * @param endurance The Endurance attribute value
 * @param vitality The Vitality attribute value
 * @param strength The Strength attribute value
 * @param dexterity The Dexterity attribute value
 * @returns The amount to add to the base value for Physical Defense
 */
function calculatePhysicalDefense(
    endurance: number,
    vitality: number,
    strength: number,
    dexterity: number,
): number {
    // Endurance, Vitality, Strength and Dexterity equally influence Physical DEF
    const attributeScore: number = endurance + vitality + strength + dexterity;

    return (
        PHYSICAL_DEFENSE_CURVE.findLast(
            (mapping) => mapping.breakpoint <= attributeScore,
        )?.value ?? 0
    );
}

/**
 * calculateCommonAbsorption will calculate the Absorption stat
 * @param attributes The attribute values
 * @returns The amount to add to the base value for Absorption
 */
function calculateCommonAbsorption(...attributes: number[]): number {
    // The points are summed and checked against the common stat curve
    // The breakpoints are scaled by the number of attributes

    const breakpointScale: number = attributes.length;
    const attributeScore: number = attributes.reduce(
        (acc, cur) => acc + cur,
        0,
    );

    return (
        ABSORPTION_STAT_CURVE.findLast(
            (mapping) => mapping.breakpoint * breakpointScale <= attributeScore,
        )?.value ?? 0
    );
}

/**
 * calculateCommonResistance will calculate the Resistance stat
 * @param primary The Primary attribute value
 * @param secondary The Secondary attribute value
 * @returns The amount to add to the base value for Resistance
 */
function calculateCommonResistance(primary: number, secondary: number): number {
    // Scales with two attributes
    // Every fourth secondary attribute value will increase Reistance one tick, three out of four primary attribute values will increase Resistance one tick
    // Start with 0 Resistance and gain 6 Resistance per tick between 1 and 10 ticks, total 60 Resistance at 10 tricks
    // Between 11 and 20 ticks you gain 8 Resistance per tick, total 140 Resistance at 20 ticks
    // Between 21 and 60 ticks you gain one Resistance per tick, total 180 Resistance at 60 ticks
    // Between 61 and 99 ticks you gain one Resistance every other tick for a total of of 200 Resistance at 99 primary and 99 secondary

    const ticks = Math.floor(secondary / 4) + Math.ceil(primary - primary / 4);
    let resistance = 0;

    // Each tier contributes nothing at its boundary, so relaxations are equivalent
    // Stryker disable next-line EqualityOperator
    if (ticks >= 0) {
        resistance += Math.min(ticks, 10) * 6;
    }
    // Stryker disable next-line EqualityOperator
    if (ticks > 10) {
        resistance += (Math.min(ticks, 20) - 10) * 8;
    }
    // Stryker disable next-line EqualityOperator
    if (ticks > 20) {
        resistance += Math.min(ticks, 60) - 20;
    }
    // Stryker disable next-line EqualityOperator
    if (ticks > 60) {
        resistance += (ticks - 60) / 2;
    }

    return resistance;
}

/**
 * calculateStatFromAttributes will calculate a stat's value based on the attributes
 * @param statId The id of the stat to calculate. {@link StatMapKey}
 * @param attributes The attributes to calculate the stat from. {@link AttributeMap<number>}
 * @returns The value of the stat
 */
export function calculateStatFromAttributes(
    statId: StatMapKey,
    attributes: AttributeMap<number>,
): number {
    let statValue = BaseStats[statId];

    // Certain stats need custom calculation
    switch (statId) {
        case "Poise":
            return (
                statValue +
                calculatePoise(attributes.Adaptability!, attributes.Endurance!)
            );
        case "SpellCastingSpeed":
            return (
                statValue +
                calculateCastingSpeed(
                    attributes.Attunement!,
                    attributes.Faith,
                    attributes.Intelligence,
                )
            );
        case "Agility":
            return (
                statValue +
                calculateAgility(
                    attributes.Adaptability!,
                    attributes.Attunement!,
                )
            );
        case "AttackPowerFire":
            return (
                statValue +
                calculateFireAttackPower(
                    attributes.Intelligence,
                    attributes.Faith,
                )
            );
        case "AttackPowerDark":
            return (
                statValue +
                calculateDarkAttackPower(
                    attributes.Intelligence,
                    attributes.Faith,
                )
            );
        case "AttackPowerPoison":
            return (
                statValue +
                calculateCommonAttackPower(
                    attributes.Dexterity,
                    attributes.Adaptability!,
                )
            );
        case "AttackPowerBleed":
            return (
                statValue +
                calculateCommonAttackPower(
                    attributes.Dexterity,
                    attributes.Faith,
                )
            );
        case "Defense":
            return (
                statValue +
                calculatePhysicalDefense(
                    attributes.Endurance!,
                    attributes.Vitality!,
                    attributes.Strength,
                    attributes.Dexterity,
                )
            );
        case "AbsorptionFire":
            return (
                statValue +
                calculateCommonAbsorption(
                    attributes.Intelligence,
                    attributes.Faith,
                )
            );
        case "AbsorptionDark":
            return (
                statValue +
                calculateCommonAbsorption(
                    Math.min(attributes.Intelligence, attributes.Faith),
                )
            );
        case "ResistanceBleed":
            return (
                statValue +
                calculateCommonResistance(
                    attributes.Adaptability!,
                    attributes.Faith,
                )
            );
        case "ResistancePoison":
            return (
                statValue +
                calculateCommonResistance(
                    attributes.Adaptability!,
                    attributes.Vitality!,
                )
            );
        case "ResistancePetrify":
            return (
                statValue +
                calculateCommonResistance(
                    attributes.Adaptability!,
                    attributes.Vigor!,
                )
            );
        case "ResistanceCurse":
            return (
                statValue +
                calculateCommonResistance(
                    attributes.Adaptability!,
                    attributes.Attunement!,
                )
            );
        // Falling out of the switch reaches the same generic scaling below
        // Stryker disable next-line ConditionalExpression
        default:
            break;
    }
    for (const [key, value] of Object.entries(AttributeToStatMap)) {
        const isEffective = value[statId];

        // Non-effective pairs have no curve and are skipped either way
        // Stryker disable next-line BlockStatement,ConditionalExpression
        if (!isEffective) {
            continue;
        }

        const attributeId = key as AttributeMapKey;
        const attributeDetails = StatCalculationDetails[attributeId];
        const statCurve = attributeDetails![statId];

        if (!statCurve) {
            console.error(
                `Stat ${statId} does not have a calculation curve for attribute ${attributeId}`,
            );
            continue;
        }

        const scalingValue = statCurve[attributes[attributeId]!];

        statValue += scalingValue;
    }

    return statValue;
}

/**
 * calculateStatDisplayValue will calculate a stat's value based on the attributes, armor, and rings
 * @param statDisplayKey The display key of the stat to calculate. {@link StatDisplayKey}
 * @param attributes The attributes to calculate the stat from. {@link AttributeMap<number>}
 * @param equippedArmor The armor to calculate the stat from. {@link ArmorSet}
 * @param equippedRings The rings to calculate the stat from. {@link EquippedRings}
 * @returns The display value of the stat
 */
export function calculateStatDisplayValue(
    statDisplayKey: StatDisplayKey,
    attributes: AttributeMap<number>,
    equippedArmor: ArmorSet,
    equippedRings: EquippedRings,
    equippedWeapons: WeaponSlots,
): number {
    const statMapKey: StatMapKey = mapDisplayKeyToStatMapKey(statDisplayKey);
    let statValue = calculateStatFromAttributes(statMapKey, attributes);
    let additiveModifier = 0;
    let multiplicativeModifier = 1.0;

    // Add armor defense/resistance
    if (StatIsDefenseOrResistance.get(statMapKey)) {
        if (
            statDisplayKey.includes("Defense") ||
            statDisplayKey.includes("Absorption")
        ) {
            switch (statDisplayKey) {
                case "DefenseStrike":
                    statValue = equippedArmor.strikeDefense(statValue);
                    break;
                case "DefenseSlash":
                    statValue = equippedArmor.slashDefense(statValue);
                    break;
                case "DefenseThrust":
                    statValue = equippedArmor.thrustDefense(statValue);
                    break;
                case "Defense":
                    // Do nothing since the display value of the "Defense" stat stays the same regardless of armor
                    break;
                default:
                    statValue += equippedArmor.defense(
                        mapDisplayKeyToArmorDefenseField(statDisplayKey),
                    );
                    break;
            }
        } else {
            statValue += equippedArmor.resistance(
                statDisplayKey.replace("Resistance", "") as ResistanceMapKey,
            );
        }
    }

    // Add active effects
    [
        ...equippedArmor.activeEffects,
        ...ringsActiveEffects(equippedRings),
        ...equippedWeapons.activeEffects,
    ]
        .filter(
            (effect) =>
                effect.TargetType === "stat" &&
                ModifierTargetToStatMapKey.get(effect.Target) === statMapKey,
        )
        .forEach((effect) => {
            switch (effect.Method) {
                case "additive":
                    additiveModifier += effect.Value;
                    break;
                case "multiplicative":
                    multiplicativeModifier += effect.Value;
                    break;
                // An empty default falls out of the switch identically
                // Stryker disable next-line ConditionalExpression
                default:
                    break;
            }
        });

    // Add active special effects from items
    ringsActiveEffects(equippedRings)
        .filter((effect) => effect.TargetType === "special")
        .forEach((effect) => {
            switch (effect.Target) {
                case "All Physical Defense":
                    if (
                        statDisplayKey === "DefenseSlash" ||
                        statDisplayKey === "DefenseThrust" ||
                        statDisplayKey === "DefenseStrike"
                    ) {
                        if (effect.Method === "additive") {
                            additiveModifier += effect.Value;
                        } else if (effect.Method === "multiplicative") {
                            multiplicativeModifier += effect.Value;
                        }
                    }
                    break;
                // Stryker disable next-line ConditionalExpression
                default:
                    break;
            }
        });

    // Add armor poise
    if (statMapKey === "Poise") {
        additiveModifier += equippedArmor.poise;
    }

    if (statMapKey === "SpellCastingSpeed") {
        // The game's raw data provides numbers that are meant to reduce cast time, but we display cast speed.
        // We just need to negate any modifiers.
        multiplicativeModifier = 1 + (1 - multiplicativeModifier);
        // Dividing by -1 negates identically to multiplying
        // Stryker disable next-line AssignmentOperator
        additiveModifier *= -1;
    }

    return (statValue + additiveModifier) * multiplicativeModifier;
}
