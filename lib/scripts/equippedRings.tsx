import ModifierDisplay from "@/lib/components/characterInfo/rightColumn/modifierDisplay";
import EquippedRings from "@/lib/interfaces/equippedRings";
import Modifier from "@/lib/interfaces/modifier";
import { AttributeMapKey } from "@/lib/types/attributeMap";

/**
 * @description Returns the active effects of the rings
 * @param rings The equipped rings. {@link EquippedRings}
 * @returns The active effects of the rings. Array of {@link Modifier}
 */
export function ringsActiveEffects(rings: EquippedRings): Modifier[] {
    return [
        ...rings[0].Modifiers,
        ...rings[1].Modifiers,
        ...rings[2].Modifiers,
        ...rings[3].Modifiers,
    ];
}

/**
 * @description Returns the attribute modifiers of the rings
 * @param rings The equipped rings. {@link EquippedRings}
 * @param attribute The attribute to get the modifiers for. {@link AttributeMapKey}
 * @returns The attribute modifiers of the rings.
 */
export function ringsAttributeModifiers(
    rings: EquippedRings,
    attribute: AttributeMapKey,
): number {
    let total = 0;
    const modifiers: Modifier[] = ringsActiveEffects(rings).filter(
        (modifier) =>
            modifier.TargetType === "attribute" &&
            modifier.Target === attribute,
    );

    modifiers.forEach((modifier) => {
        total += modifier.Value;
    });

    return total;
}

/**
 * @description Returns the modifier displays of the rings
 * @param rings The equipped rings. {@link EquippedRings}
 * @returns The modifier displays of the rings. Array of {@link ModifierDisplay}
 */
export function ringsModifierDisplays(rings: EquippedRings) {
    const entries: { description: string; equipmentName: string }[] = [];

    [rings[0], rings[1], rings[2], rings[3]].forEach((ring) => {
        ring.Modifiers.forEach((modifier) => {
            entries.push({
                description: modifier.Description,
                equipmentName: ring.Name,
            });
        });

        if (ring.ItemDiscovery > 0) {
            entries.push({
                description: `Increase Item Discovery by ${ring.ItemDiscovery}`,
                equipmentName: ring.Name,
            });
        }
    });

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
 * @description Returns the weight of the rings
 * @param rings The equipped rings. {@link EquippedRings}
 * @returns The weight of the rings.
 */
export function ringsWeight(rings: EquippedRings): number {
    return (
        rings[0].Weight + rings[1].Weight + rings[2].Weight + rings[3].Weight
    );
}
