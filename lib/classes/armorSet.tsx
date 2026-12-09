import ModifierDisplay from "@/lib/components/characterInfo/rightColumn/modifierDisplay";
import { Chestpieces, Gauntlets, Helmets, Leggings } from "@/lib/gameData";
import Armor from "@/lib/interfaces/armor";
import EquippedArmor from "@/lib/interfaces/equippedArmor";
import Modifier from "@/lib/interfaces/modifier";
import { reinforcedValue } from "@/lib/scripts/slopeIntercept";
import { AttributeMapKey } from "@/lib/types/attributeMap";
import { DefenseMapKey } from "@/lib/types/defenseMap";
import { ResistanceMapKey } from "@/lib/types/resistanceMap";

export type ArmorSetKey = "helmet" | "chestpiece" | "gauntlets" | "leggings";

/**
 * @class ArmorSet
 * @description A class representing an armor set. Provides static methods for creating armor sets. Provides methods for getting and setting armor set data.
 *
 * @member {@link EquippedArmor} helmet - The helmet equipped in the armor set. Initialized to No Armor.
 * @member {@link EquippedArmor} chestpiece - The chestpiece equipped in the armor set. Initialized to No Armor.
 * @member {@link EquippedArmor} gauntlets - The gauntlets equipped in the armor set. Initialized to No Armor.
 * @member {@link EquippedArmor} leggings - The leggings equipped in the armor set. Initialized to No Armor.
 */
class ArmorSet {
    // MEMBERS

    /**
     * @member {@link EquippedArmor} helmet - The helmet equipped in the armor set.
     */
    public helmet: EquippedArmor = {
        data: structuredClone(Helmets[0]),
        reinforcementLevel: 0,
    };

    /**
     * @member {@link EquippedArmor} chestpiece - The chestpiece equipped in the armor set.
     */
    public chestpiece: EquippedArmor = {
        data: structuredClone(Chestpieces[0]),
        reinforcementLevel: 0,
    };

    /**
     * @member {@link EquippedArmor} gauntlets - The gauntlets equipped in the armor set.
     */
    public gauntlets: EquippedArmor = {
        data: structuredClone(Gauntlets[0]),
        reinforcementLevel: 0,
    };

    /**
     * @member {@link EquippedArmor} leggings - The leggings equipped in the armor set.
     */
    public leggings: EquippedArmor = {
        data: structuredClone(Leggings[0]),
        reinforcementLevel: 0,
    };

    // STATIC METHODS

    /**
     * @method fromArmorSet
     * @static
     * @description Creates a new armor set from an existing armor set.
     * @param given - The {@link ArmorSet} from which to copy.
     * @returns The new {@link ArmorSet}.
     */
    public static fromArmorSet(given: ArmorSet): ArmorSet {
        const newArmorSet = new ArmorSet();
        newArmorSet.copyFrom(given);
        return newArmorSet;
    }

    /**
     * @method fromEquippedArmor
     * @static
     * @description Creates a new armor set from equipped armors.
     * @param helmet - The helmet equipped in the armor set. {@link EquippedArmor}.
     * @param chestpiece - The chestpiece equipped in the armor set. {@link EquippedArmor}.
     * @param gauntlets - The gauntlets equipped in the armor set. {@link EquippedArmor}.
     * @param leggings - The leggings equipped in the armor set. {@link EquippedArmor}.
     * @returns The new {@link ArmorSet}.
     */
    public static fromEquippedArmor(
        helmet: EquippedArmor,
        chestpiece: EquippedArmor,
        gauntlets: EquippedArmor,
        leggings: EquippedArmor,
    ): ArmorSet {
        const newArmorSet = new ArmorSet();
        newArmorSet.helmet = structuredClone(helmet);
        newArmorSet.chestpiece = structuredClone(chestpiece);
        newArmorSet.gauntlets = structuredClone(gauntlets);
        newArmorSet.leggings = structuredClone(leggings);
        return newArmorSet;
    }

    /**
     * @method fromArmor
     * @static
     * @description Creates a new armor set from armor data.
     * @param helmet - The helmet data in the armor set. {@link Armor}.
     * @param chestpiece - The chestpiece data in the armor set. {@link Armor}.
     * @param gauntlets - The gauntlets data in the armor set. {@link Armor}.
     * @param leggings - The leggings data in the armor set. {@link Armor}.
     * @returns The new armor set. {@link ArmorSet}.
     */
    public static fromArmor(
        helmet: Armor,
        chestpiece: Armor,
        gauntlets: Armor,
        leggings: Armor,
    ): ArmorSet {
        const newArmorSet = new ArmorSet();
        newArmorSet.helmet.data = structuredClone(helmet);
        newArmorSet.chestpiece.data = structuredClone(chestpiece);
        newArmorSet.gauntlets.data = structuredClone(gauntlets);
        newArmorSet.leggings.data = structuredClone(leggings);
        return newArmorSet;
    }

    // GETTERS & SETTERS

    /**
     * @member pieces
     * @description Gets the equipped armor pieces in display order.
     * @returns The array of {@link EquippedArmor} pieces.
     */
    private get pieces(): EquippedArmor[] {
        return [this.helmet, this.chestpiece, this.gauntlets, this.leggings];
    }

    /**
     * @method getArmor
     * @description Gets the armor set data for a given field.
     * @param slot The field to get the data for. Key of {@link ArmorSet}.
     * @returns The {@link EquippedArmor} data for the given field.
     */
    public getArmor(slot: ArmorSetKey): EquippedArmor {
        if (this[slot] === undefined || this[slot] === null) {
            // panic out
            throw new Error(`ArmorSet slot '${slot}' is undefined`);
        }

        if (typeof this[slot] !== "object") {
            // panic out
            throw new Error(
                `ArmorSet slot '${slot}' is not an object. Type: ${typeof this[slot]}, Value: ${this[slot]}`,
            );
        }

        return this[slot];
    }

    /**
     * @method setArmor
     * @description Sets the armor set data for a given field.
     * @param field The field to set the data for. Must refer to a member and not a method. Key of {@link ArmorSet}.
     * @param value The {@link EquippedArmor} to which the field should be set.
     */
    public setArmor(field: keyof ArmorSet, value: EquippedArmor) {
        if (value === undefined || value === null) {
            throw new Error(
                `Cannot set ArmorSet slot '${field}' to undefined or null`,
            );
        }

        if (typeof value !== "object") {
            throw new Error(
                `Cannot set ArmorSet slot '${field}' to a non-EquippedArmor object`,
            );
        }

        this[field as ArmorSetKey] = value;
    }

    /**
     * @method copyFrom
     * @description Copies the armor set from another armor set.
     * @param armorSet The {@link ArmorSet} from which to copy.
     */
    public copyFrom(armorSet: ArmorSet) {
        this.helmet = structuredClone(armorSet.helmet);
        this.chestpiece = structuredClone(armorSet.chestpiece);
        this.gauntlets = structuredClone(armorSet.gauntlets);
        this.leggings = structuredClone(armorSet.leggings);
    }

    // PUBLIC METHODS

    /**
     * @method weight
     * @description Gets the total weight of the armor set.
     * @returns The total weight of the armor set.
     */
    public get weight(): number {
        return this.pieces.reduce(
            (total, piece) => total + piece.data.Weight,
            0,
        );
    }

    /**
     * @method poise
     * @description Gets the total poise of the armor set.
     * @returns {number} The total poise of the armor set.
     */
    public get poise(): number {
        return this.pieces.reduce(
            (total, piece) => total + piece.data.Poise,
            0,
        );
    }

    /**
     * @method itemDiscovery
     * @description Gets the total item discovery of the armor set.
     * @returns {number} The total item discovery of the armor set.
     */
    public get itemDiscovery(): number {
        return this.pieces.reduce(
            (total, piece) => total + piece.data.ItemDiscovery,
            0,
        );
    }

    /**
     * @method getModifierDisplays
     * @description Gets the ModifierDisplay components for the armor set.
     * @returns The {@link ModifierDisplay}s for the armor set.
     */
    public get modifierDisplays() {
        const entries: { description: string; equipmentName: string }[] = [];

        for (const piece of this.pieces) {
            for (const modifier of piece.data.Modifiers) {
                entries.push({
                    description: modifier.Description,
                    equipmentName: piece.data.Name,
                });
            }

            if (piece.data.ItemDiscovery > 0) {
                entries.push({
                    description: `Increase Item Discovery by ${piece.data.ItemDiscovery}`,
                    equipmentName: piece.data.Name,
                });
            }
        }

        return entries.map((entry, index) => (
            <ModifierDisplay
                key={index}
                description={entry.description}
                equipmentName={entry.equipmentName}
                isOddRow={index % 2 === 0}
            />
        ));
    }

    /**
     * @method activeEffects
     * @description Gets the active effects of the armor set.
     * @returns The active effects of the armor set. Array of {@link Modifier}s.
     */
    public get activeEffects(): Modifier[] {
        return this.pieces.flatMap((piece) => piece.data.Modifiers);
    }

    /**
     * @description Sums the defense values of an armor set for a given defense field.
     * @param defenseField The defense field to sum the values for. {@link DefenseMapKey}.
     * @returns The sum of the defense values for the given field.
     */
    private sumReinforced(select: (data: Armor) => number): number {
        return this.pieces.reduce(
            (total, piece) =>
                total + reinforcedValue(select(piece.data), piece.reinforcementLevel),
            0,
        );
    }

    public defense(defenseField: DefenseMapKey): number {
        return this.sumReinforced((data) => data.Defenses[defenseField]);
    }

    /**
     * @description Sums the resistance values of an armor set for a given resistance field.
     * @param resistanceField The resistance field to sum the values for. {@link ResistanceMapKey}.
     * @returns The sum of the resistance values for the given field.
     */
    public resistance(resistanceField: ResistanceMapKey): number {
        return this.sumReinforced((data) => data.Resistances[resistanceField]);
    }

    /**
     * @method attributeModifier
     * @description Gets the total attribute modifier of the armor set for a given attribute.
     * @param attribute The attribute to get the modifier for. {@link AttributeMapKey}.
     * @returns {number} The total attribute modifier of the armor set for the given attribute.
     */
    public attributeModifier(attribute: AttributeMapKey): number {
        let modifierSum = 0;

        this.activeEffects
            .filter(
                (modifier) =>
                    modifier.TargetType === "attribute" &&
                    modifier.Target === attribute,
            )
            .forEach((modifier) => {
                modifierSum += modifier.Value;
            });

        return modifierSum;
    }

    /**
     * @method thrustDefense
     * @description Gets the total thrust defense of the armor set.
     * @param physicalDefense The physical defense of the character.
     * @returns {number} The total thrust defense of the armor set.
     */
    private scalingDefense(
        defenseField: DefenseMapKey,
        physicalDefense: number,
    ): number {
        return this.pieces.reduce(
            (total, piece) =>
                total +
                reinforcedValue(
                    piece.data.Defenses[defenseField],
                    piece.reinforcementLevel,
                ) +
                physicalDefense * piece.data.DefenseScalingPhysical,
            0,
        );
    }

    public thrustDefense(physicalDefense: number): number {
        return this.scalingDefense("Thrust", physicalDefense);
    }

    /**
     * @method slashDefense
     * @description Gets the total slash defense of the armor set.
     * @param physicalDefense The physical defense of the character.
     * @returns {number} The total slash defense of the armor set.
     */
    public slashDefense(physicalDefense: number): number {
        return this.scalingDefense("Slash", physicalDefense);
    }

    /**
     * @method strikeDefense
     * @description Gets the total strike defense of the armor set.
     * @param physicalDefense The physical defense of the character.
     * @returns {number} The total strike defense of the armor set.
     */
    public strikeDefense(physicalDefense: number): number {
        return this.scalingDefense("Strike", physicalDefense);
    }
}

export default ArmorSet;
