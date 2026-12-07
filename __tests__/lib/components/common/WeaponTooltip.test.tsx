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
        <p>{`equipped:${equippedWeapons.rightPrimary.name}`}</p>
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

        expect(screen.getByText("equipped:Fists")).toBeTruthy();

        fireEvent.click(screen.getByText("Right Hand Primary"));

        expect(screen.getByText("equipped:Mock Blade")).toBeTruthy();

        unmount();
    });
});
