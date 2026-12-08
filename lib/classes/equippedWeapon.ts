import ArmorSet from "@/lib/classes/armorSet";
import WeaponSlots from "@/lib/classes/weaponSlots";
import { Weapons } from "@/lib/gameData";
import EquippedRings from "@/lib/interfaces/equippedRings";
import Infusion from "@/lib/interfaces/infusion";
import Modifier from "@/lib/interfaces/modifier";
import { Scaling, ScalingFactors } from "@/lib/interfaces/scaling";
import Weapon from "@/lib/interfaces/weapon";
import { reinforcedValue } from "@/lib/scripts/slopeIntercept";
import { calculateStatDisplayValue } from "@/lib/scripts/statCalculation";
import AttackPowerTypeMap, {
    AttackPowerTypeMapKey,
} from "@/lib/types/attackPowerTypeMap";
import AttributeMap from "@/lib/types/attributeMap";
import { InfusionMapKey } from "@/lib/types/infusionMap";
import { UUID } from "crypto";

/**
 * @type EquippedWeapon
 * @description An interface representing an equipped weapon.
 * @member data - The weapon being equipped. {@link Weapon}
 * @member reinforcementLevel - The reinforcement level of the weapon.
 * @member infusion - The infusion applied to the weapon. {@link InfusionMapKey}
 */
class EquippedWeapon {
    private _id: UUID = "00000000-0000-0000-0000-000000000000";
    private _data: Weapon = structuredClone(Weapons[0]);

    public reinforcementLevel: number = 0;
    public infusionKey: InfusionMapKey = "Standard";

    // STATIC METHODS

    public static fromEquippedWeapon(
        equippedWeapon: EquippedWeapon,
    ): EquippedWeapon {
        const equippedWeaponCopy = new EquippedWeapon();
        equippedWeaponCopy.copyFrom(equippedWeapon);

        return equippedWeaponCopy;
    }

    public static fromWeapon(weapon: Weapon): EquippedWeapon {
        const equippedWeapon = new EquippedWeapon();
        equippedWeapon._data = structuredClone(weapon);

        // Fists already carry the zero UUID from the field initializer
        // Stryker disable next-line BlockStatement
        if (weapon.Name === "Fists") {
            equippedWeapon._id = "00000000-0000-0000-0000-000000000000";
        } else if (weapon.Name === "Fist (Vanquisher's Seal)") {
            equippedWeapon._id = "00000000-0000-0000-0000-000000000001";
        } else {
            equippedWeapon._id = crypto.randomUUID() as UUID;
        }

        return equippedWeapon;
    }

    // GETTERS & SETTERS

    public get modifiers(): Modifier[] {
        return this._data.Modifiers;
    }

    public get name(): string {
        return this._data.Name;
    }

    public get infusions(): Infusion[] {
        return this._data.Infusions;
    }

    public get maxReinforcementLevel(): number {
        return this._data.MaxReinforcementLevel;
    }

    public get infusion(): Infusion {
        return this.infusions.find(
            (infusion) => infusion.Name === this.infusionKey,
        )!;
    }

    public get requirements(): AttributeMap<number> {
        return this._data.Requirements;
    }

    public get scaling(): ScalingFactors {
        const scalingIndex = ("Level" +
            this.reinforcementLevel
                .toString()
                .padStart(2, "0")) as keyof Scaling;
        return this.infusion.Scaling[scalingIndex];
    }

    public get weight(): number {
        return this._data.Weight;
    }

    public get id(): UUID {
        return this._id;
    }

    public copyFrom(equippedWeapon: EquippedWeapon) {
        this._id = equippedWeapon._id;
        this._data = structuredClone(equippedWeapon._data);
        this.reinforcementLevel = equippedWeapon.reinforcementLevel;
        this.infusionKey = equippedWeapon.infusionKey;
    }

    // PUBLIC METHODS

    public get baseDamage(): AttackPowerTypeMap<number> {
        const damages: AttackPowerTypeMap<number> = {
            Physical: 0,
            Magic: 0,
            Lightning: 0,
            Fire: 0,
            Dark: 0,
            Poison: 0,
            Bleed: 0,
            Petrify: 0,
            Curse: 0,
        };

        for (const [attackPowerType, formula] of Object.entries(
            this.infusion.Damages,
        )) {
            damages[attackPowerType as AttackPowerTypeMapKey] +=
                reinforcedValue(formula, this.reinforcementLevel) *
                this.infusion.BaseDamageScaling *
                this.infusion.DamageRates[
                    attackPowerType as AttackPowerTypeMapKey
                ]!;

            if (
                attackPowerType == "Physical" &&
                this.infusionKey != "Standard" &&
                this.infusionKey != "Raw"
            ) {
                damages[attackPowerType as AttackPowerTypeMapKey] /= 2;
            }
        }

        return damages;
    }

    public scalingDamage(
        virtualAttributes: AttributeMap<number>,
        equippedArmor: ArmorSet,
        equippedRings: EquippedRings,
        equippedWeapons: WeaponSlots,
    ): AttackPowerTypeMap<number> {
        const damages: AttackPowerTypeMap<number> = {
            Physical: 0,
            Magic: 0,
            Lightning: 0,
            Fire: 0,
            Dark: 0,
            Poison: 0,
            Bleed: 0,
            Petrify: 0,
            Curse: 0,
        };
        // const specialEffects = [
        //     ...ringsActiveEffects(equippedRings),
        //     ...equippedArmor.activeEffects,
        //     ...equippedWeapons.activeEffects(),
        // ].filter((effect) => effect.TargetType == "special");

        // Physical
        if (this.baseDamage.Physical) {
            damages.Physical +=
                calculateStatDisplayValue(
                    "PhysicalAttackPowerByStrength",
                    virtualAttributes,
                    equippedArmor,
                    equippedRings,
                    equippedWeapons,
                ) * this.scaling.PhysicalByStrength;
            damages.Physical +=
                calculateStatDisplayValue(
                    "PhysicalAttackPowerByDexterity",
                    virtualAttributes,
                    equippedArmor,
                    equippedRings,
                    equippedWeapons,
                ) * this.scaling.PhysicalByDexterity;
            if (this.infusionKey === "Enchanted") {
                // Enchanted infusion this.scaling physical damage by Intelligence
                damages.Physical +=
                    calculateStatDisplayValue(
                        "AttackPowerMagic",
                        virtualAttributes,
                        equippedArmor,
                        equippedRings,
                        equippedWeapons,
                    ) * this.scaling.PhysicalByEnchant;
            }
            // specialEffects.forEach((effect) => {
            //     switch (
            //         effect.SpEffect
            //         // TODO: Handle special effects that scale physical damage
            //     ) {
            //     }
            // });
        }

        // Magic
        if (this.baseDamage.Magic) {
            damages.Magic +=
                calculateStatDisplayValue(
                    "AttackPowerMagic",
                    virtualAttributes,
                    equippedArmor,
                    equippedRings,
                    equippedWeapons,
                ) * this.scaling.Magic;
        }

        // Lightning
        if (this.baseDamage.Lightning) {
            damages.Lightning +=
                calculateStatDisplayValue(
                    "AttackPowerLightning",
                    virtualAttributes,
                    equippedArmor,
                    equippedRings,
                    equippedWeapons,
                ) * this.scaling.Lightning;
        }

        // Fire
        if (this.baseDamage.Fire) {
            damages.Fire +=
                calculateStatDisplayValue(
                    "AttackPowerFire",
                    virtualAttributes,
                    equippedArmor,
                    equippedRings,
                    equippedWeapons,
                ) * this.scaling.Fire;
        }

        // Dark
        if (this.baseDamage.Dark) {
            damages.Dark +=
                calculateStatDisplayValue(
                    "AttackPowerDark",
                    virtualAttributes,
                    equippedArmor,
                    equippedRings,
                    equippedWeapons,
                ) * this.scaling.Dark;
        }

        // Poison
        if (this.baseDamage.Poison) {
            damages.Poison! +=
                calculateStatDisplayValue(
                    "AttackPowerPoison",
                    virtualAttributes,
                    equippedArmor,
                    equippedRings,
                    equippedWeapons,
                ) * this.scaling.Poison!;
        }

        // Bleed
        if (this.baseDamage.Bleed) {
            damages.Bleed! +=
                calculateStatDisplayValue(
                    "AttackPowerBleed",
                    virtualAttributes,
                    equippedArmor,
                    equippedRings,
                    equippedWeapons,
                ) * this.scaling.Bleed!;
        }

        return damages;
    }

    public totalDamage(
        equippedWeapons: WeaponSlots,
        virtualAttributes: AttributeMap<number>,
        equippedArmor: ArmorSet,
        equippedRings: EquippedRings,
    ): AttackPowerTypeMap<number> {
        const damages: AttackPowerTypeMap<number> = this.baseDamage;
        const scaling: AttackPowerTypeMap<number> = this.scalingDamage(
            virtualAttributes,
            equippedArmor,
            equippedRings,
            equippedWeapons,
        );

        for (const damageType in damages) {
            damages[damageType as AttackPowerTypeMapKey] +=
                scaling[damageType as AttackPowerTypeMapKey]!;
        }

        return damages;
    }
}

export default EquippedWeapon;
