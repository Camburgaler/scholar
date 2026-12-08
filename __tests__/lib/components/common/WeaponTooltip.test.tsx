import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import EquippedWeapon from "@/lib/classes/equippedWeapon";
import WeaponTooltip from "@/lib/components/common/WeaponTooltip";
import { createMockInfusion, createMockWeapon } from "@/test/helpers/fixtures";
import { TestProviders } from "@/test/helpers/providers";
import { useWikiTargetDispatch } from "@/lib/reducers/configs/wikiTarget";
import { useEquippedWeapons } from "@/lib/reducers/equipment/equippedWeapons";
import Modifier from "@/lib/interfaces/modifier";

function WikiTargetButtons() {
    const setWikiTarget = useWikiTargetDispatch();

    return (
        <>
            <button onClick={() => setWikiTarget({ value: "fextralife" })}>
                set-fextralife
            </button>
            <button onClick={() => setWikiTarget({ value: "wikiDot" })}>
                set-wikidot
            </button>
            <button onClick={() => setWikiTarget({ value: "fandom" })}>
                set-fandom
            </button>
            <button onClick={() => setWikiTarget({ value: "wikiGG" })}>
                set-wikigg
            </button>
        </>
    );
}

function EquippedWeaponProbe() {
    const equippedWeapons = useEquippedWeapons();

    return (
        <p>{`equipped:${[
            equippedWeapons.leftPrimary,
            equippedWeapons.rightPrimary,
            equippedWeapons.leftSecondary,
            equippedWeapons.rightSecondary,
            equippedWeapons.leftTertiary,
            equippedWeapons.rightTertiary,
        ]
            .map((weapon) => weapon.name)
            .join(",")}`}</p>
    );
}

function makeWeapon(overrides: Parameters<typeof createMockWeapon>[0]) {
    return EquippedWeapon.fromWeapon(createMockWeapon(overrides));
}

function renderTooltip(equippedWeapon: EquippedWeapon) {
    return render(
        <TestProviders>
            <EquippedWeaponProbe />
            <WikiTargetButtons />
            <WeaponTooltip equippedWeapon={equippedWeapon} side="right">
                <button>weapon-trigger</button>
            </WeaponTooltip>
        </TestProviders>,
    );
}

describe("WeaponTooltip", () => {
    it("does not render the content until the trigger is focused", () => {
        const { unmount } = renderTooltip(makeWeapon({ Name: "Mock Blade" }));

        expect(screen.queryByText("Mock Blade")).toBeNull();

        fireEvent.focus(screen.getByText("weapon-trigger"));

        expect(screen.getByText("Mock Blade")).toBeTruthy();

        unmount();
    });

    it("renders the attack power, requirements, scaling and equip sections", () => {
        const weapon = makeWeapon({
            Name: "Mock Blade",
            Requirements: { Strength: 12 } as never,
        });
        const { unmount } = renderTooltip(weapon);

        fireEvent.focus(screen.getByText("weapon-trigger"));

        expect(screen.getByText("Attack Power")).toBeTruthy();
        expect(screen.getByText("Requirements")).toBeTruthy();
        expect(screen.getByText("Strength")).toBeTruthy();
        expect(screen.getByText("Scaling")).toBeTruthy();
        expect(screen.getByText("Special Effects")).toBeTruthy();
        expect(screen.getByText("Equip")).toBeTruthy();
        expect(screen.getByText("Left Hand Primary")).toBeTruthy();
        expect(screen.getByText("Right Hand Tertiary")).toBeTruthy();

        unmount();
    });

    it("shows None when the weapon has no requirements or modifiers", () => {
        const { unmount } = renderTooltip(makeWeapon({ Name: "Plain Blade" }));

        fireEvent.focus(screen.getByText("weapon-trigger"));

        const italicElements = screen.getAllByText("None");

        expect(italicElements.length).toBeGreaterThanOrEqual(2);

        unmount();
    });

    it("lists the weapon's modifiers as special effects", () => {
        const modifier: Modifier = {
            Description: "Raises HP by 50",
            TargetType: "stat",
            Target: "Max HP",
            Method: "additive",
            Value: 50,
            SpEffect: "",
        };
        const { unmount } = renderTooltip(
            makeWeapon({ Name: "Gift Blade", Modifiers: [modifier] }),
        );

        fireEvent.focus(screen.getByText("weapon-trigger"));

        expect(screen.getByText("Raises HP by 50")).toBeTruthy();

        unmount();
    });

    it("prefixes the title with the infusion and reinforcement level", () => {
        const weapon = makeWeapon({
            Name: "Mock Blade",
            Infusions: [
                createMockInfusion({ Name: "Standard" }),
                createMockInfusion({ Name: "Magic" }),
            ],
        });
        weapon.infusionKey = "Magic";
        weapon.reinforcementLevel = 2;

        const { unmount } = renderTooltip(weapon);

        fireEvent.focus(screen.getByText("weapon-trigger"));

        expect(screen.getByText("Magic Mock Blade +2")).toBeTruthy();

        unmount();
    });

    it("links to the wiki of the configured wiki target", () => {
        const { unmount } = renderTooltip(makeWeapon({ Name: "Mock Blade" }));

        fireEvent.focus(screen.getByText("weapon-trigger"));

        const link = screen.getByText(/Wiki/).closest("a") as HTMLAnchorElement;

        expect(link.getAttribute("href")).toBe(
            "https://darksouls2.wiki.gg/wiki/Mock_Blade",
        );

        fireEvent.click(screen.getByText("set-fextralife"));
        expect(link.getAttribute("href")).toBe(
            "https://darksouls2.wiki.fextralife.com/Mock_Blade",
        );

        fireEvent.click(screen.getByText("set-wikidot"));
        expect(link.getAttribute("href")).toBe(
            "https://darksouls2.wikidot.com/mock-blade",
        );

        fireEvent.click(screen.getByText("set-fandom"));
        expect(link.getAttribute("href")).toBe(
            "https://darksouls.fandom.com/wiki/Mock_Blade",
        );

        fireEvent.click(screen.getByText("set-wikigg"));
        expect(link.getAttribute("href")).toBe(
            "https://darksouls2.wiki.gg/wiki/Mock_Blade",
        );

        unmount();
    });

    it("uses special wiki links for Fists and Majestic Greatsword variants", () => {
        const { unmount } = renderTooltip(
            makeWeapon({ Name: "Fist (Vanquisher's Seal)" }),
        );

        fireEvent.focus(screen.getByText("weapon-trigger"));

        const link = screen.getByText(/Wiki/).closest("a") as HTMLAnchorElement;

        expect(link.getAttribute("href")).toBe(
            "https://darksouls2.wiki.gg/wiki/Bare_Fist",
        );

        fireEvent.click(screen.getByText("set-fextralife"));
        expect(link.getAttribute("href")).toBe(
            "https://darksouls2.wiki.fextralife.com/Vanquisher's_Seal",
        );

        fireEvent.click(screen.getByText("set-wikidot"));
        expect(link.getAttribute("href")).toBe(
            "https://darksouls2.wikidot.com/fist",
        );

        fireEvent.click(screen.getByText("set-fandom"));
        expect(link.getAttribute("href")).toBe(
            "https://darksouls.fandom.com/wiki/Fists_(Dark_Souls_II)",
        );

        unmount();
    });

    it("uses the shared Majestic Greatsword link for both hands", () => {
        const { unmount } = renderTooltip(
            makeWeapon({ Name: "Majestic Greatsword (Left Hand)" }),
        );

        fireEvent.focus(screen.getByText("weapon-trigger"));

        const link = screen.getByText(/Wiki/).closest("a") as HTMLAnchorElement;

        expect(link.getAttribute("href")).toBe(
            "https://darksouls2.wiki.gg/wiki/Majestic_Greatsword",
        );

        unmount();
    });

    it("appends the game suffix to fandom links of known weapons", () => {
        const { unmount } = renderTooltip(makeWeapon({ Name: "Club" }));

        fireEvent.focus(screen.getByText("weapon-trigger"));

        fireEvent.click(screen.getByText("set-fandom"));

        const link = screen.getByText(/Wiki/).closest("a") as HTMLAnchorElement;

        expect(link.getAttribute("href")).toBe(
            "https://darksouls.fandom.com/wiki/Club_(Dark_Souls_II)",
        );

        unmount();
    });

    it("equips the weapon through the equip buttons", () => {
        const { unmount } = renderTooltip(makeWeapon({ Name: "Mock Blade" }));

        fireEvent.focus(screen.getByText("weapon-trigger"));

        expect(
            screen.getByText("equipped:Fists,Fists,Fists,Fists,Fists,Fists"),
        ).toBeTruthy();

        fireEvent.click(screen.getByText("Right Hand Primary"));

        expect(
            screen.getByText("equipped:Fists,Mock Blade,Fists,Fists,Fists,Fists"),
        ).toBeTruthy();

        fireEvent.click(screen.getByText("Left Hand Primary"));

        expect(
            screen.getByText(
                "equipped:Mock Blade,Fists,Fists,Fists,Fists,Fists",
            ),
        ).toBeTruthy();

        fireEvent.click(screen.getByText("Left Hand Secondary"));

        expect(
            screen.getByText(
                "equipped:Fists,Fists,Mock Blade,Fists,Fists,Fists",
            ),
        ).toBeTruthy();

        fireEvent.click(screen.getByText("Right Hand Secondary"));

        expect(
            screen.getByText(
                "equipped:Fists,Fists,Fists,Mock Blade,Fists,Fists",
            ),
        ).toBeTruthy();

        fireEvent.click(screen.getByText("Left Hand Tertiary"));

        expect(
            screen.getByText(
                "equipped:Fists,Fists,Fists,Fists,Mock Blade,Fists",
            ),
        ).toBeTruthy();

        fireEvent.click(screen.getByText("Right Hand Tertiary"));

        expect(
            screen.getByText(
                "equipped:Fists,Fists,Fists,Fists,Fists,Mock Blade",
            ),
        ).toBeTruthy();

        unmount();
    });

    it("renders poison and bleed scaling columns for status infusions", () => {
        const infusion = createMockInfusion({
            Name: "Poison",
            DamageRates: { Physical: 0.7, Poison: 100, Bleed: 50 },
        });
        infusion.Scaling.Level00 = {
            PhysicalByStrength: 0.5,
            PhysicalByDexterity: 0.5,
            Poison: 0.3,
            Bleed: 0.2,
        } as never;
        const weapon = makeWeapon({
            Name: "Venom Blade",
            Infusions: [infusion],
        });
        weapon.infusionKey = "Poison";

        const { unmount } = renderTooltip(weapon);

        fireEvent.focus(screen.getByText("weapon-trigger"));

        expect(screen.getByText("PSN")).toBeTruthy();
        expect(screen.getByText("BLD")).toBeTruthy();
        expect(screen.getByText("0.15")).toBeTruthy();
        expect(screen.getByText("0.10")).toBeTruthy();

        unmount();
    });

    it("uses the shared Majestic Greatsword link on every wiki target", () => {
        const { unmount } = renderTooltip(
            makeWeapon({ Name: "Majestic Greatsword (Right Hand)" }),
        );

        fireEvent.focus(screen.getByText("weapon-trigger"));

        const link = screen.getByText(/Wiki/).closest("a") as HTMLAnchorElement;

        expect(link.getAttribute("href")).toBe(
            "https://darksouls2.wiki.gg/wiki/Majestic_Greatsword",
        );

        fireEvent.click(screen.getByText("set-fextralife"));
        expect(link.getAttribute("href")).toBe(
            "https://darksouls2.wiki.fextralife.com/Majestic_Greatsword",
        );

        fireEvent.click(screen.getByText("set-wikidot"));
        expect(link.getAttribute("href")).toBe(
            "https://darksouls2.wikidot.com/majestic-greatsword",
        );

        fireEvent.click(screen.getByText("set-fandom"));
        expect(link.getAttribute("href")).toBe(
            "https://darksouls.fandom.com/wiki/Majestic_Greatsword",
        );

        unmount();
    });

    it("renders every damage type column for a full-damage raw infusion", () => {
        const infusion = createMockInfusion({
            Name: "Raw",
            DamageRates: {
                Physical: 1,
                Magic: 1,
                Fire: 1,
                Lightning: 1,
                Dark: 1,
                Poison: 1,
                Bleed: 1,
            },
        });
        infusion.Scaling.Level00 = {
            PhysicalByStrength: 0.5,
            PhysicalByDexterity: 0.5,
            Magic: 0.4,
            Fire: 0.35,
            Lightning: 0.3,
            Dark: 0.25,
            Poison: 0.2,
            Bleed: 0.1,
        } as never;
        const weapon = makeWeapon({
            Name: "Chaos Blade",
            Infusions: [infusion],
        });
        weapon.infusionKey = "Raw";

        const { unmount } = renderTooltip(weapon);

        fireEvent.focus(screen.getByText("weapon-trigger"));

        expect(screen.getByText("STR")).toBeTruthy();
        expect(screen.getByText("DEX")).toBeTruthy();
        expect(screen.getByText("MGC")).toBeTruthy();
        expect(screen.getByText("FIR")).toBeTruthy();
        expect(screen.getByText("LTG")).toBeTruthy();
        expect(screen.getByText("DRK")).toBeTruthy();
        expect(screen.getByText("PSN")).toBeTruthy();
        expect(screen.getByText("BLD")).toBeTruthy();
        expect(screen.getAllByText("0.50").length).toBe(2);
        expect(screen.getByText("0.40")).toBeTruthy();
        expect(screen.getByText("0.35")).toBeTruthy();
        expect(screen.getByText("0.30")).toBeTruthy();
        expect(screen.getByText("0.25")).toBeTruthy();
        expect(screen.getByText("0.20")).toBeTruthy();
        expect(screen.getByText("0.10")).toBeTruthy();

        unmount();
    });

    it("renders every damage type column for a non-standard infusion", () => {
        const infusion = createMockInfusion({
            Name: "Dark",
            DamageRates: {
                Physical: 0.5,
                Dark: 1,
                Magic: 0.5,
                Fire: 0.5,
                Lightning: 0.5,
                Poison: 0.5,
                Bleed: 0.5,
            },
        });
        infusion.Scaling.Level00 = {
            PhysicalByStrength: 0.5,
            PhysicalByDexterity: 0.5,
            Magic: 0.4,
            Fire: 0.35,
            Lightning: 0.3,
            Dark: 0.25,
            Poison: 0.2,
            Bleed: 0.1,
        } as never;
        const weapon = makeWeapon({
            Name: "Shadow Blade",
            Infusions: [infusion],
        });
        weapon.infusionKey = "Dark";

        const { unmount } = renderTooltip(weapon);

        fireEvent.focus(screen.getByText("weapon-trigger"));

        expect(screen.getAllByText("0.25").length).toBe(2);
        expect(screen.getByText("0.20")).toBeTruthy();
        expect(screen.getByText("0.17")).toBeTruthy();
        expect(screen.getByText("0.15")).toBeTruthy();
        expect(screen.getByText("0.12")).toBeTruthy();
        expect(screen.getByText("0.10")).toBeTruthy();
        expect(screen.getByText("0.05")).toBeTruthy();

        unmount();
    });
});
