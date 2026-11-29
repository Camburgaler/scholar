import { ArmorSetKey } from "@/lib/classes/armorSet";
import { Chestpieces, Gauntlets, Helmets, Leggings } from "@/lib/gameData";
import Armor from "@/lib/interfaces/armor";
import { useVirtualAttributes } from "@/lib/reducers/attributes/virtualAttributes";
import {
    useEquippedArmorSet,
    useEquippedArmorSetDispatch,
} from "@/lib/reducers/equipment/equippedArmorSet";
import { filterArmor, getArmorByName } from "@/lib/scripts/armor";
import { JSX, useEffect, useMemo } from "react";

// TODO: add a lock toggle to this similar to the one for the starting class
//    the lock would control how the armor optimization behaves
//    (e.g. if the armor is locked, the optimization should not change it)

/**
 * ArmorDisplay
 * @description A component that displays a piece of the equipped armor set.
 * @prop label: The name of the armor to display.
 * @prop isOddRow: Whether the row is odd or even. Optional.
 */
export function ArmorDisplay(props: {
    label: string;
    isOddRow?: boolean;
}): JSX.Element {
    // Props
    const { label, isOddRow } = props;

    // Context
    const equippedArmorSet = useEquippedArmorSet();
    const setEquippedArmor = useEquippedArmorSetDispatch();
    const virtualAttributes = useVirtualAttributes();

    // Constants
    const armorListMap = useMemo(
        () =>
            new Map<string, Armor[]>([
                ["Helmet", Helmets],
                ["Chestpiece", Chestpieces],
                ["Gauntlets", Gauntlets],
                ["Leggings", Leggings],
            ]),
        [],
    );
    const slot: ArmorSetKey = label.toLowerCase() as ArmorSetKey;

    // Extract only the relevant armor slot data for effect dependency
    const equippedArmorSlot = equippedArmorSet.getArmor(slot);

    // Effects
    useEffect(() => {
        // when the virtual attributes change, if the new attributes don't meet the current armor requirements, unequip the armor
        if (
            !filterArmor(armorListMap.get(label)!, virtualAttributes).some(
                (armor) => armor.Name === equippedArmorSlot.data.Name,
            )
        ) {
            setEquippedArmor({
                slot: slot,
                equippedArmor: {
                    data: armorListMap.get(label)![0],
                    reinforcementLevel: 0,
                },
            });
        }
    }, [
        virtualAttributes,
        equippedArmorSlot,
        setEquippedArmor,
        slot,
        label,
        armorListMap,
    ]);

    // TODO: add on-hover tooltip that shows the stats of the currently equipped armor
    // TODO: add graph of normal distribution of armor stats and where the currently equipped armor falls on that distribution
    return (
        <div
            className="flex gap-1 w-full justify-between"
            style={{
                backgroundColor: isOddRow
                    ? "var(--primary)"
                    : "var(--secondary)",
            }}
        >
            <label
                className="flex items-center justify-center h-full"
                htmlFor={label}
            >
                {label}:
            </label>
            <div className="flex gap-1 items-center justify-center h-full">
                <select
                    className="flex text-left h-full max-w-50"
                    id={label}
                    defaultValue="0"
                    onChange={(e) =>
                        setEquippedArmor({
                            slot: slot,
                            equippedArmor: {
                                data: getArmorByName(
                                    armorListMap.get(label)!,
                                    e.target.value,
                                ),
                                reinforcementLevel: 0,
                            },
                        })
                    }
                >
                    {filterArmor(
                        armorListMap.get(label)!,
                        virtualAttributes,
                    ).map((armor) => (
                        <option key={armor.Name} value={armor.Name}>
                            {armor.Name}
                        </option>
                    ))}
                </select>
                <select
                    className="flex text-left h-full min-w-15"
                    value={equippedArmorSlot.reinforcementLevel}
                    onChange={(e) =>
                        setEquippedArmor({
                            slot: slot,
                            equippedArmor: {
                                data: equippedArmorSlot.data,
                                reinforcementLevel: Number(e.target.value),
                            },
                        })
                    }
                >
                    {[
                        ...Array(
                            equippedArmorSlot.data.MaxReinforcementLevel + 1,
                        ),
                    ].map((_, index) => (
                        <option key={index} value={index}>
                            +{index}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}
