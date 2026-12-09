import EquippedWeapon from "@/lib/classes/equippedWeapon";
import ModifierDisplay from "@/lib/components/characterInfo/rightColumn/modifierDisplay";
import Modifier from "@/lib/interfaces/modifier";
import Weapon from "@/lib/interfaces/weapon";
import { UUID } from "crypto";
import { JSX } from "react/jsx-runtime";

/**
 * @type WeaponEquipSlot
 * @description The equip slot of a weapon.
 */
export type WeaponEquipSlot =
    | "leftPrimary"
    | "leftSecondary"
    | "leftTertiary"
    | "rightPrimary"
    | "rightSecondary"
    | "rightTertiary";
export const WeaponEquipSlots: WeaponEquipSlot[] = [
    "leftPrimary",
    "leftSecondary",
    "leftTertiary",
    "rightPrimary",
    "rightSecondary",
    "rightTertiary",
];

/**
 * @class WeaponSlots
 * @description A collection of equipped weapons.
 * @member LeftHandWeaponPrimary: The left hand primary weapon. {@link EquippedWeapon}
 * @member LeftHandWeaponSecondary: The left hand secondary weapon. {@link EquippedWeapon}
 * @member LeftHandWeaponTertiary: The left hand tertiary weapon. {@link EquippedWeapon}
 * @member RightHandWeaponPrimary: The right hand primary weapon. {@link EquippedWeapon}
 * @member RightHandWeaponSecondary: The right hand secondary weapon. {@link EquippedWeapon}
 * @member RightHandWeaponTertiary: The right hand tertiary weapon. {@link EquippedWeapon}
 */
export default class WeaponSlots {
    // MEMBERS

    /**
     * @member LeftHandWeaponPrimary: The left hand primary weapon. {@link EquippedWeapon}
     */
    private _leftPrimary = new EquippedWeapon();

    /**
     * @member LeftHandWeaponSecondary: The left hand secondary weapon. {@link EquippedWeapon}
     */
    private _leftSecondary = new EquippedWeapon();

    /**
     * @member LeftHandWeaponTertiary: The left hand tertiary weapon. {@link EquippedWeapon}
     */
    private _leftTertiary = new EquippedWeapon();

    /**
     * @member RightHandWeaponPrimary: The right hand primary weapon. {@link EquippedWeapon}
     */
    private _rightPrimary = new EquippedWeapon();

    /**
     * @member RightHandWeaponSecondary: The right hand secondary weapon. {@link EquippedWeapon}
     */
    private _rightSecondary = new EquippedWeapon();

    /**
     * @member RightHandWeaponTertiary: The right hand tertiary weapon. {@link EquippedWeapon}
     */
    private _rightTertiary = new EquippedWeapon();

    // STATIC METHODS

    /**
     * @description Creates a new {@link WeaponSlots} from an existing {@link WeaponSlots}.
     * @param slots The {@link WeaponSlots} to copy.
     * @returns The new {@link WeaponSlots}.
     */
    public static fromWeaponSlots(slots: WeaponSlots): WeaponSlots {
        const weaponSlots = new WeaponSlots();
        weaponSlots.copyFrom(slots);
        return weaponSlots;
    }

    /**
     * @description Creates a new {@link WeaponSlots} from {@link EquippedWeapon}s.
     * @param lp The left hand primary weapon. {@link EquippedWeapon}
     * @param ls The left hand secondary weapon. {@link EquippedWeapon}
     * @param lt The left hand tertiary weapon. {@link EquippedWeapon}
     * @param rp The right hand primary weapon. {@link EquippedWeapon}
     * @param rs The right hand secondary weapon. {@link EquippedWeapon}
     * @param rt The right hand tertiary weapon. {@link EquippedWeapon}
     * @returns The new {@link WeaponSlots}.
     */
    public static fromEquippedWeapons(
        lp: EquippedWeapon,
        ls: EquippedWeapon,
        lt: EquippedWeapon,
        rp: EquippedWeapon,
        rs: EquippedWeapon,
        rt: EquippedWeapon,
    ): WeaponSlots {
        const weaponSlots = new WeaponSlots();
        weaponSlots.leftPrimary = lp;
        weaponSlots.leftSecondary = ls;
        weaponSlots.leftTertiary = lt;
        weaponSlots.rightPrimary = rp;
        weaponSlots.rightSecondary = rs;
        weaponSlots.rightTertiary = rt;
        return weaponSlots;
    }

    /**
     * @description Creates a new {@link WeaponSlots} from {@link Weapon}s.
     * @param lp The left hand primary weapon. {@link Weapon}
     * @param ls The left hand secondary weapon. {@link Weapon}
     * @param lt The left hand tertiary weapon. {@link Weapon}
     * @param rp The right hand primary weapon. {@link Weapon}
     * @param rs The right hand secondary weapon. {@link Weapon}
     * @param rt The right hand tertiary weapon. {@link Weapon}
     * @returns The new {@link WeaponSlots}.
     */
    public static fromWeapons(
        lp: Weapon,
        ls: Weapon,
        lt: Weapon,
        rp: Weapon,
        rs: Weapon,
        rt: Weapon,
    ): WeaponSlots {
        const weaponSlots = new WeaponSlots();
        weaponSlots.leftPrimary = EquippedWeapon.fromWeapon(lp);
        weaponSlots.leftSecondary = EquippedWeapon.fromWeapon(ls);
        weaponSlots.leftTertiary = EquippedWeapon.fromWeapon(lt);
        weaponSlots.rightPrimary = EquippedWeapon.fromWeapon(rp);
        weaponSlots.rightSecondary = EquippedWeapon.fromWeapon(rs);
        weaponSlots.rightTertiary = EquippedWeapon.fromWeapon(rt);
        return weaponSlots;
    }

    // GETTERS & SETTERS

    public get leftPrimary(): EquippedWeapon {
        return this._leftPrimary;
    }

    public set leftPrimary(weapon: EquippedWeapon) {
        this._leftPrimary = EquippedWeapon.fromEquippedWeapon(weapon);
    }

    public get leftSecondary(): EquippedWeapon {
        return this._leftSecondary;
    }

    public set leftSecondary(weapon: EquippedWeapon) {
        this._leftSecondary = EquippedWeapon.fromEquippedWeapon(weapon);
    }

    public get leftTertiary(): EquippedWeapon {
        return this._leftTertiary;
    }

    public set leftTertiary(weapon: EquippedWeapon) {
        this._leftTertiary = EquippedWeapon.fromEquippedWeapon(weapon);
    }

    public get rightPrimary(): EquippedWeapon {
        return this._rightPrimary;
    }

    public set rightPrimary(weapon: EquippedWeapon) {
        this._rightPrimary = EquippedWeapon.fromEquippedWeapon(weapon);
    }

    public get rightSecondary(): EquippedWeapon {
        return this._rightSecondary;
    }

    public set rightSecondary(weapon: EquippedWeapon) {
        this._rightSecondary = EquippedWeapon.fromEquippedWeapon(weapon);
    }

    public get rightTertiary(): EquippedWeapon {
        return this._rightTertiary;
    }

    public set rightTertiary(weapon: EquippedWeapon) {
        this._rightTertiary = EquippedWeapon.fromEquippedWeapon(weapon);
    }

    public get weight(): number {
        return (
            this.leftPrimary.weight +
            this.leftSecondary.weight +
            this.leftTertiary.weight +
            this.rightPrimary.weight +
            this.rightSecondary.weight +
            this.rightTertiary.weight
        );
    }

    /**
     * @description Copies the {@link WeaponSlots} from another {@link WeaponSlots}.
     * @param source The {@link WeaponSlots} to copy.
     */
    public copyFrom(source: WeaponSlots): void {
        this.leftPrimary = source.leftPrimary;
        this.leftSecondary = source.leftSecondary;
        this.leftTertiary = source.leftTertiary;
        this.rightPrimary = source.rightPrimary;
        this.rightSecondary = source.rightSecondary;
        this.rightTertiary = source.rightTertiary;
    }

    /**
     * @description Gets the {@link EquippedWeapon} for a {@link WeaponEquipSlot} of the {@link WeaponSlots}.
     * @param slot The {@link WeaponEquipSlot} to get.
     * @returns The {@link EquippedWeapon} for the given {@link WeaponEquipSlot}.
     */
    public getWeapon(slot: WeaponEquipSlot): EquippedWeapon {
        return this[slot];
    }

    /**
     * @description Sets the {@link EquippedWeapon} for a {@link WeaponEquipSlot} of the {@link WeaponSlots}.
     * @param slot The {@link WeaponEquipSlot} to set.
     * @param equippedWeapon The {@link EquippedWeapon} to set.
     */
    public setWeapon(
        slot: WeaponEquipSlot,
        equippedWeapon: EquippedWeapon,
    ): void {
        if (typeof this[slot] !== "object") {
            // panic out
            throw new Error(`ArmorSet field ${slot} is not a member`);
        }

        this[slot] = equippedWeapon;
    }

    // PUBLIC METHODS

    /**
     * @method getModifierDisplays
     * @description Gets the ModifierDisplay components for the weapon slots.
     * @returns The {@link ModifierDisplay}s for the weapon slots.
     */
    public get modifierDisplays() {
        const activeEffects: JSX.Element[] = [];
        let isOddRow = true;

        this.leftPrimary.modifiers.forEach((modifier) => {
            activeEffects.push(
                <ModifierDisplay
                    description={modifier.Description}
                    equipmentName={this.leftPrimary.name}
                    isOddRow={isOddRow}
                />,
            );
            isOddRow = !isOddRow;
        });

        this.leftSecondary.modifiers.forEach((modifier) => {
            activeEffects.push(
                <ModifierDisplay
                    description={modifier.Description}
                    equipmentName={this.leftSecondary.name}
                    isOddRow={isOddRow}
                />,
            );
            isOddRow = !isOddRow;
        });

        this.leftTertiary.modifiers.forEach((modifier) => {
            activeEffects.push(
                <ModifierDisplay
                    description={modifier.Description}
                    equipmentName={this.leftTertiary.name}
                    isOddRow={isOddRow}
                />,
            );
            isOddRow = !isOddRow;
        });

        this.rightPrimary.modifiers.forEach((modifier) => {
            activeEffects.push(
                <ModifierDisplay
                    description={modifier.Description}
                    equipmentName={this.rightPrimary.name}
                    isOddRow={isOddRow}
                />,
            );
            isOddRow = !isOddRow;
        });

        this.rightSecondary.modifiers.forEach((modifier) => {
            activeEffects.push(
                <ModifierDisplay
                    description={modifier.Description}
                    equipmentName={this.rightSecondary.name}
                    isOddRow={isOddRow}
                />,
            );
            isOddRow = !isOddRow;
        });

        this.rightTertiary.modifiers.forEach((modifier) => {
            activeEffects.push(
                <ModifierDisplay
                    description={modifier.Description}
                    equipmentName={this.rightTertiary.name}
                    isOddRow={isOddRow}
                />,
            );
            isOddRow = !isOddRow;
        });

        return activeEffects;
    }

    /**
     * @method activeEffects
     * @description Gets the active effects of the weapon slots.
     * @returns The active effects of the weapon slots. Array of {@link Modifier}s.
     */
    public get activeEffects(): Modifier[] {
        const activeEffects: Modifier[] = [];

        this.leftPrimary.modifiers.forEach((modifier) => {
            activeEffects.push(modifier);
        });

        this.leftSecondary.modifiers.forEach((modifier) => {
            activeEffects.push(modifier);
        });

        this.leftTertiary.modifiers.forEach((modifier) => {
            activeEffects.push(modifier);
        });

        this.rightPrimary.modifiers.forEach((modifier) => {
            activeEffects.push(modifier);
        });

        this.rightSecondary.modifiers.forEach((modifier) => {
            activeEffects.push(modifier);
        });

        this.rightTertiary.modifiers.forEach((modifier) => {
            activeEffects.push(modifier);
        });

        return activeEffects;
    }

    public getSlotById(id: UUID): WeaponEquipSlot | undefined {
        switch (id) {
            case this.leftPrimary.id:
                return "leftPrimary";
            case this.leftSecondary.id:
                return "leftSecondary";
            case this.leftTertiary.id:
                return "leftTertiary";
            case this.rightPrimary.id:
                return "rightPrimary";
            case this.rightSecondary.id:
                return "rightSecondary";
            case this.rightTertiary.id:
                return "rightTertiary";
            // An empty default returns undefined implicitly
            // Stryker disable next-line ConditionalExpression
            default:
                return undefined;
        }
    }
}
