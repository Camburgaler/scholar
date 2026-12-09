import { fireEvent, render, screen } from "@testing-library/react";
import EquippedWeapon from "@/lib/classes/equippedWeapon";
import { Helmets, Rings, Weapons } from "@/lib/gameData";
import { TwoHandingProvider, useTwoHanding, useTwoHandingDispatch } from "@/lib/reducers/attributes/twoHanding";
import { FocusedAttributeProvider, useFocusedAttribute, useFocusedAttributeDispatch } from "@/lib/reducers/attributes/focusedAttribute";
import { useVirtualAttributes, useVirtualAttributesDispatch } from "@/lib/reducers/attributes/virtualAttributes";
import { useSortingConfig, useSortingConfigDispatch } from "@/lib/reducers/configs/sortingConfig";
import { useWeaponSorting, useWeaponSortingDispatch } from "@/lib/reducers/configs/weaponSorting";
import { useWikiTarget, useWikiTargetDispatch } from "@/lib/reducers/configs/wikiTarget";
import { useEquippedArmorSet, useEquippedArmorSetDispatch } from "@/lib/reducers/equipment/equippedArmorSet";
import { useEquippedRings, useEquippedRingsDispatch } from "@/lib/reducers/equipment/equippedRings";
import { useEquippedWeapons, useEquippedWeaponsDispatch } from "@/lib/reducers/equipment/equippedWeapons";
import { useWeaponInventory, useWeaponInventoryDispatch } from "@/lib/reducers/equipment/weaponInventory";
import { createMockWeapon } from "@/test/helpers/fixtures";
import { renderWithProviders } from "@/test/helpers/providers";
import { describe, expect, it } from "vitest";

describe("sortingConfig reducer", () => {
    function Harness() {
        const value = useSortingConfig();
        const dispatch = useSortingConfigDispatch();

        return (
            <>
                <p>{`sorting-config:${value}`}</p>
                <button onClick={() => dispatch({ value: "weapon" })}>
                    set-weapon
                </button>
                <button onClick={() => dispatch({ value: "armor" })}>
                    set-armor
                </button>
            </>
        );
    }

    it("starts at none and switches between values", () => {
        renderWithProviders(<Harness />);

        expect(screen.getByText("sorting-config:none")).toBeTruthy();

        fireEvent.click(screen.getByText("set-weapon"));
        expect(screen.getByText("sorting-config:weapon")).toBeTruthy();

        fireEvent.click(screen.getByText("set-armor"));
        expect(screen.getByText("sorting-config:armor")).toBeTruthy();
    });

    it("resets to none when the same value is dispatched", () => {
        renderWithProviders(<Harness />);

        fireEvent.click(screen.getByText("set-weapon"));
        fireEvent.click(screen.getByText("set-weapon"));

        expect(screen.getByText("sorting-config:none")).toBeTruthy();
    });
});

describe("wikiTarget reducer", () => {
    function Harness() {
        const value = useWikiTarget();
        const dispatch = useWikiTargetDispatch();

        return (
            <>
                <p>{`wiki-target:${value}`}</p>
                <button onClick={() => dispatch({ value: "fextralife" })}>
                    set-fextralife
                </button>
            </>
        );
    }

    it("defaults to wikiGG and accepts a new target", () => {
        renderWithProviders(<Harness />);

        expect(screen.getByText("wiki-target:wikiGG")).toBeTruthy();

        fireEvent.click(screen.getByText("set-fextralife"));
        expect(screen.getByText("wiki-target:fextralife")).toBeTruthy();
    });
});

describe("twoHanding reducer", () => {
    function Harness() {
        const value = useTwoHanding();
        const dispatch = useTwoHandingDispatch();

        return (
            <>
                <p>{`two-handing:${value}`}</p>
                <button onClick={() => dispatch({ value: true })}>on</button>
                <button onClick={() => dispatch({ value: false })}>off</button>
            </>
        );
    }

    it("defaults to false and follows the dispatched value", () => {
        render(<TwoHandingProvider><Harness /></TwoHandingProvider>);

        expect(screen.getByText("two-handing:false")).toBeTruthy();

        fireEvent.click(screen.getByText("on"));
        expect(screen.getByText("two-handing:true")).toBeTruthy();

        fireEvent.click(screen.getByText("off"));
        expect(screen.getByText("two-handing:false")).toBeTruthy();
    });
});

describe("focusedAttribute reducer", () => {
    function Harness() {
        const value = useFocusedAttribute();
        const dispatch = useFocusedAttributeDispatch();

        return (
            <>
                <p>{`focused:${value ?? "null"}`}</p>
                <button onClick={() => dispatch("Vigor")}>focus-vigor</button>
                <button onClick={() => dispatch("Endurance")}>
                    focus-endurance
                </button>
                <button onClick={() => dispatch(null)}>blur</button>
            </>
        );
    }

    it("holds a focused attribute until cleared", () => {
        render(<FocusedAttributeProvider><Harness /></FocusedAttributeProvider>);

        expect(screen.getByText("focused:null")).toBeTruthy();

        fireEvent.click(screen.getByText("focus-vigor"));
        expect(screen.getByText("focused:Vigor")).toBeTruthy();

        fireEvent.click(screen.getByText("blur"));
        expect(screen.getByText("focused:null")).toBeTruthy();
    });

    it("keeps the current focus when a new attribute is focused", () => {
        render(<FocusedAttributeProvider><Harness /></FocusedAttributeProvider>);

        fireEvent.click(screen.getByText("focus-vigor"));
        fireEvent.click(screen.getByText("focus-endurance"));

        expect(screen.getByText("focused:Vigor")).toBeTruthy();

        fireEvent.click(screen.getByText("blur"));
        fireEvent.click(screen.getByText("focus-endurance"));

        expect(screen.getByText("focused:Endurance")).toBeTruthy();
    });
});

describe("virtualAttributes reducer", () => {
    function Harness() {
        const attributes = useVirtualAttributes();
        const dispatch = useVirtualAttributesDispatch();

        return (
            <>
                <p>{`vigor:${attributes.Vigor}`}</p>
                <p>{`attunement:${attributes.Attunement}`}</p>
                <button
                    onClick={() =>
                        dispatch(new Map([["Vigor", 30] as const]))
                    }
                >
                    set-vigor
                </button>
                <button
                    onClick={() =>
                        dispatch(new Map([["Attunement", 20] as const]))
                    }
                >
                    set-attunement
                </button>
            </>
        );
    }

    it("starts at zero and merges dispatched attributes", () => {
        renderWithProviders(<Harness />);

        expect(screen.getByText("vigor:0")).toBeTruthy();

        fireEvent.click(screen.getByText("set-vigor"));
        expect(screen.getByText("vigor:30")).toBeTruthy();

        fireEvent.click(screen.getByText("set-attunement"));
        expect(screen.getByText("attunement:20")).toBeTruthy();
        expect(screen.getByText("vigor:30")).toBeTruthy();
    });
});

describe("weaponSorting reducer", () => {
    function Harness() {
        const config = useWeaponSorting();
        const dispatch = useWeaponSortingDispatch();

        return (
            <>
                <p>{`requirements:${config.mustMeetRequirements}`}</p>
                <p>{`reinforcement:${config.reinforcementLevel}`}</p>
                <button
                    onClick={() =>
                        dispatch({ key: "mustMeetRequirements", value: true })
                    }
                >
                    filter-requirements
                </button>
                <button
                    onClick={() =>
                        dispatch({ key: "reinforcementLevel", value: 5 })
                    }
                >
                    set-reinforcement
                </button>
            </>
        );
    }

    it("updates individual keys of the sorting config", () => {
        renderWithProviders(<Harness />);

        expect(screen.getByText("requirements:false")).toBeTruthy();
        expect(screen.getByText("reinforcement:0")).toBeTruthy();

        fireEvent.click(screen.getByText("filter-requirements"));
        expect(screen.getByText("requirements:true")).toBeTruthy();

        fireEvent.click(screen.getByText("set-reinforcement"));
        expect(screen.getByText("reinforcement:5")).toBeTruthy();
        expect(screen.getByText("requirements:true")).toBeTruthy();
    });

    function DefaultsHarness() {
        const config = useWeaponSorting();

        return (
            <>
                <p>{`infusions:${JSON.stringify(config.enabledInfusions)}`}</p>
                <p>{`damageTypes:${JSON.stringify(config.enabledDamageTypes)}`}</p>
                <p>{`categories:${JSON.stringify(config.enabledCategories)}`}</p>
            </>
        );
    }

    it("starts with every infusion and damage type enabled", () => {
        renderWithProviders(<DefaultsHarness />);

        expect(
            screen.getByText(
                'infusions:{"Standard":true,"Magic":true,"Fire":true,"Lightning":true,"Dark":true,"Poison":true,"Bleed":true,"Raw":true,"Enchanted":true,"Mundane":true}',
            ),
        ).toBeTruthy();
        expect(
            screen.getByText(
                'damageTypes:{"Physical":true,"Magic":true,"Fire":true,"Lightning":true,"Dark":true,"Poison":true,"Bleed":true,"Petrify":true,"Curse":true}',
            ),
        ).toBeTruthy();
    });

    it("starts with melee categories enabled and ranged, shield, and catalyst categories disabled", () => {
        renderWithProviders(<DefaultsHarness />);

        expect(
            screen.getByText(
                'categories:{"Axe":true,"Claw":true,"Curved Greatsword":true,"Curved Sword":true,"Dagger":true,"Fist":true,"Greataxe":true,"Great Hammer":true,"Greatsword":true,"Halberd":true,"Hammer":true,"Katana":true,"Lance":true,"Scythe":true,"Spear":true,"Straight Sword":true,"Thrusting Sword":true,"Twinblade":true,"Ultra Greatsword":true,"Whip":true,"Bow":false,"Crossbow":false,"Greatbow":false,"Small Shield":false,"Standard Shield":false,"Greatshield":false,"Staff":false,"Chime":false,"Hands":false}',
            ),
        ).toBeTruthy();
    });
});

describe("equippedArmorSet reducer", () => {
    function Harness() {
        const armorSet = useEquippedArmorSet();
        const dispatch = useEquippedArmorSetDispatch();

        return (
            <>
                <p>{`helmet:${armorSet.getArmor("helmet").data.Name}`}</p>
                <button
                    onClick={() =>
                        dispatch({
                            slot: "helmet",
                            equippedArmor: {
                                data: Helmets.find(
                                    (armor) => armor.Name === "Thief Mask",
                                )!,
                                reinforcementLevel: 3,
                            },
                        })
                    }
                >
                    equip-thief-mask
                </button>
            </>
        );
    }

    it("equips an armor piece in the requested slot", () => {
        renderWithProviders(<Harness />);

        expect(screen.getByText("helmet:No Helmet")).toBeTruthy();

        fireEvent.click(screen.getByText("equip-thief-mask"));
        expect(screen.getByText("helmet:Thief Mask")).toBeTruthy();
    });
});

describe("equippedRings reducer", () => {
    function Harness() {
        const rings = useEquippedRings();
        const dispatch = useEquippedRingsDispatch();

        return (
            <>
                <p>{`ring1:${rings[1].Name}`}</p>
                <button
                    onClick={() =>
                        dispatch({ slot: 1, ring: Rings[2] })
                    }
                >
                    equip-ring
                </button>
            </>
        );
    }

    it("defaults every slot to the first ring and equips on dispatch", () => {
        renderWithProviders(<Harness />);

        expect(screen.getByText(`ring1:${Rings[0].Name}`)).toBeTruthy();

        fireEvent.click(screen.getByText("equip-ring"));
        expect(screen.getByText(`ring1:${Rings[2].Name}`)).toBeTruthy();
    });
});

const broadsword = EquippedWeapon.fromWeapon(
    Weapons.find((weapon) => weapon.Name === "Broadsword")!,
);

const fists = EquippedWeapon.fromWeapon(
    Weapons.find((weapon) => weapon.Name === "Fists")!,
);

const vanquishersSeal = EquippedWeapon.fromWeapon(
    Weapons.find((weapon) => weapon.Name === "Fist (Vanquisher's Seal)")!,
);

describe("equippedWeapons reducer", () => {
    function Harness() {
        const slots = useEquippedWeapons();
        const dispatch = useEquippedWeaponsDispatch();

        return (
            <>
                <p>{`right:${slots.rightPrimary.name}`}</p>
                <p>{`left:${slots.leftPrimary.name}`}</p>
                <button
                    onClick={() =>
                        dispatch({
                            slot: "rightPrimary",
                            equippedWeapon: broadsword,
                        })
                    }
                >
                    equip-broadsword-right
                </button>
                <button
                    onClick={() =>
                        dispatch({
                            slot: "leftPrimary",
                            equippedWeapon:
                                EquippedWeapon.fromEquippedWeapon(broadsword),
                        })
                    }
                >
                    equip-broadsword-left
                </button>
            </>
        );
    }

    it("equips a weapon in the requested slot", () => {
        renderWithProviders(<Harness />);

        expect(screen.getByText("right:Fists")).toBeTruthy();
        expect(screen.getByText("left:Fists")).toBeTruthy();

        fireEvent.click(screen.getByText("equip-broadsword-right"));
        expect(screen.getByText("right:Broadsword")).toBeTruthy();
        expect(screen.getByText("left:Fists")).toBeTruthy();
    });

    it("clears another slot that held the same weapon", () => {
        renderWithProviders(<Harness />);

        fireEvent.click(screen.getByText("equip-broadsword-right"));
        fireEvent.click(screen.getByText("equip-broadsword-left"));

        expect(screen.getByText("left:Broadsword")).toBeTruthy();
        expect(screen.getByText("right:Fists")).toBeTruthy();
    });

    function ExemptionHarness() {
        const slots = useEquippedWeapons();
        const dispatch = useEquippedWeaponsDispatch();

        return (
            <>
                <p>{`right:${slots.rightPrimary.name}`}</p>
                <p>{`left:${slots.leftPrimary.name}`}</p>
                <button
                    onClick={() =>
                        dispatch({
                            slot: "leftPrimary",
                            equippedWeapon: fists,
                        })
                    }
                >
                    equip-fists-left
                </button>
                <button
                    onClick={() =>
                        dispatch({
                            slot: "rightPrimary",
                            equippedWeapon: vanquishersSeal,
                        })
                    }
                >
                    equip-seal-right
                </button>
                <button
                    onClick={() =>
                        dispatch({
                            slot: "leftPrimary",
                            equippedWeapon: vanquishersSeal,
                        })
                    }
                >
                    equip-seal-left
                </button>
                <button
                    onClick={() =>
                        dispatch({
                            slot: "rightPrimary",
                            equippedWeapon: broadsword,
                        })
                    }
                >
                    equip-broadsword-right
                </button>
                <button
                    onClick={() =>
                        dispatch({
                            slot: "leftPrimary",
                            equippedWeapon: mockBlade,
                        })
                    }
                >
                    equip-blade-left
                </button>
            </>
        );
    }

    it("keeps Fists in the other slot when equipping Fists", () => {
        renderWithProviders(<ExemptionHarness />);

        fireEvent.click(screen.getByText("equip-fists-left"));

        expect(screen.getByText("right:Fists")).toBeTruthy();
        expect(screen.getByText("left:Fists")).toBeTruthy();
    });

    it("keeps Vanquisher's Seal in the other slot when equipping it twice", () => {
        renderWithProviders(<ExemptionHarness />);

        fireEvent.click(screen.getByText("equip-seal-right"));
        fireEvent.click(screen.getByText("equip-seal-left"));

        expect(
            screen.getByText("right:Fist (Vanquisher's Seal)"),
        ).toBeTruthy();
        expect(screen.getByText("left:Fist (Vanquisher's Seal)")).toBeTruthy();
    });

    const upgradedFists = EquippedWeapon.fromWeapon(
        Weapons.find((weapon) => weapon.Name === "Fists")!,
    );
    upgradedFists.reinforcementLevel = 5;

    function FistsExemptionHarness() {
        const slots = useEquippedWeapons();
        const dispatch = useEquippedWeaponsDispatch();

        return (
            <>
                <p>{`right:${slots.rightPrimary.name}#${slots.rightPrimary.reinforcementLevel}`}</p>
                <p>{`left:${slots.leftPrimary.name}#${slots.leftPrimary.reinforcementLevel}`}</p>
                <button
                    onClick={() =>
                        dispatch({
                            slot: "rightPrimary",
                            equippedWeapon: upgradedFists,
                        })
                    }
                >
                    equip-upgraded-fists-right
                </button>
                <button
                    onClick={() =>
                        dispatch({
                            slot: "leftPrimary",
                            equippedWeapon: fists,
                        })
                    }
                >
                    equip-fists-left
                </button>
            </>
        );
    }

    it("keeps an upgraded Fists instance in the other slot when equipping Fists", () => {
        renderWithProviders(<FistsExemptionHarness />);

        fireEvent.click(screen.getByText("equip-upgraded-fists-right"));
        fireEvent.click(screen.getByText("equip-fists-left"));

        expect(screen.getByText("right:Fists#5")).toBeTruthy();
        expect(screen.getByText("left:Fists#0")).toBeTruthy();
    });

    it("keeps a different weapon in the other slot when equipping", () => {
        renderWithProviders(<ExemptionHarness />);

        fireEvent.click(screen.getByText("equip-broadsword-right"));
        fireEvent.click(screen.getByText("equip-blade-left"));

        expect(screen.getByText("right:Broadsword")).toBeTruthy();
        expect(screen.getByText("left:Mock Blade")).toBeTruthy();
    });
});

const mockBlade = EquippedWeapon.fromWeapon(
    createMockWeapon({ Name: "Mock Blade" }),
);

describe("weaponInventory reducer", () => {
    function Harness() {
        const inventory = useWeaponInventory();
        const dispatch = useWeaponInventoryDispatch();

        return (
            <>
                <p>{`count:${inventory.length}`}</p>
                <p>{`first:${inventory[0]?.name ?? "empty"}`}</p>
                <button
                    onClick={() =>
                        dispatch({
                            action: "add",
                            data: mockBlade,
                        })
                    }
                >
                    add-mock
                </button>
                <button
                    onClick={() =>
                        dispatch({
                            action: "add",
                            data:
                                EquippedWeapon.fromEquippedWeapon(mockBlade),
                        })
                    }
                >
                    add-mock-again
                </button>
                <button
                    onClick={() =>
                        dispatch({
                            action: "remove",
                            data: inventory.find(
                                (weapon) => weapon.name === "Mock Blade",
                            )!,
                        })
                    }
                >
                    remove-mock
                </button>
            </>
        );
    }

    it("adds and removes weapons from the inventory", () => {
        renderWithProviders(<Harness />);

        expect(screen.getByText("count:0")).toBeTruthy();

        fireEvent.click(screen.getByText("add-mock"));
        expect(screen.getByText("count:1")).toBeTruthy();
        expect(screen.getByText("first:Mock Blade")).toBeTruthy();

        fireEvent.click(screen.getByText("remove-mock"));
        expect(screen.getByText("count:0")).toBeTruthy();
    });

    it("replaces an existing weapon with the same id", () => {
        renderWithProviders(<Harness />);

        fireEvent.click(screen.getByText("add-mock"));
        fireEvent.click(screen.getByText("add-mock-again"));

        expect(screen.getByText("count:1")).toBeTruthy();
    });

    function FistsHarness() {
        const inventory = useWeaponInventory();
        const dispatch = useWeaponInventoryDispatch();

        return (
            <>
                <p>{`names:${inventory.map((weapon) => weapon.name).join("|")}`}</p>
                <button
                    onClick={() => dispatch({ action: "add", data: fists })}
                >
                    add-fists
                </button>
                <button
                    onClick={() =>
                        dispatch({ action: "add", data: vanquishersSeal })
                    }
                >
                    add-seal
                </button>
                <button
                    onClick={() => dispatch({ action: "add", data: mockBlade })}
                >
                    add-blade
                </button>
            </>
        );
    }

    it("keeps Fists in the inventory when adding a normal weapon", () => {
        renderWithProviders(<FistsHarness />);

        fireEvent.click(screen.getByText("add-fists"));
        fireEvent.click(screen.getByText("add-blade"));

        expect(screen.getByText("names:Fists|Mock Blade")).toBeTruthy();
    });

    it("replaces Vanquisher's Seal when Fists are added", () => {
        renderWithProviders(<FistsHarness />);

        fireEvent.click(screen.getByText("add-seal"));
        fireEvent.click(screen.getByText("add-fists"));

        expect(screen.getByText("names:Fists")).toBeTruthy();
    });

    it("keeps a normal weapon that was added before Fists", () => {
        renderWithProviders(<FistsHarness />);

        fireEvent.click(screen.getByText("add-blade"));
        fireEvent.click(screen.getByText("add-fists"));

        expect(screen.getByText("names:Mock Blade|Fists")).toBeTruthy();
    });
});

describe("default dispatch contexts", () => {
    function NoopDispatchHarness() {
        const setSortingConfig = useSortingConfigDispatch();
        const setWeaponSorting = useWeaponSortingDispatch();
        const setWikiTarget = useWikiTargetDispatch();
        const setTwoHanding = useTwoHandingDispatch();
        const setFocusedAttribute = useFocusedAttributeDispatch();
        const setVirtualAttributes = useVirtualAttributesDispatch();
        const setEquippedArmorSet = useEquippedArmorSetDispatch();
        const setEquippedRings = useEquippedRingsDispatch();
        const setEquippedWeapons = useEquippedWeaponsDispatch();
        const setWeaponInventory = useWeaponInventoryDispatch();

        return (
            <button
                onClick={() => {
                    setSortingConfig({ value: "weapon" });
                    setWeaponSorting({} as never);
                    setWikiTarget({ value: "fextralife" });
                    setTwoHanding({ value: true });
                    setFocusedAttribute(null);
                    setVirtualAttributes(new Map());
                    setEquippedArmorSet({} as never);
                    setEquippedRings({} as never);
                    setEquippedWeapons({} as never);
                    setWeaponInventory({} as never);
                }}
            >
                call-default-dispatches
            </button>
        );
    }

    it("falls back to the noop default dispatches when no provider is present", () => {
        render(<NoopDispatchHarness />);

        expect(() =>
            fireEvent.click(screen.getByText("call-default-dispatches")),
        ).not.toThrow();
    });
});
