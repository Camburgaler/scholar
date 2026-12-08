import { act, fireEvent, screen } from "@testing-library/react";
import WeaponSorting from "@/lib/components/configs/WeaponSorting";
import { useWeaponSorting } from "@/lib/reducers/configs/weaponSorting";
import { useVirtualAttributesDispatch } from "@/lib/reducers/attributes/virtualAttributes";
import { renderWithProviders } from "@/test/helpers/providers";
import { describe, expect, it } from "vitest";

function WeaponSortingProbe() {
    const config = useWeaponSorting();

    return (
        <p>{`probe:${JSON.stringify({
            reinforcementLevel: config.reinforcementLevel,
            mustMeetRequirements: config.mustMeetRequirements,
            compareTotalDamage: config.compareTotalDamage,
            includeStatusEffects: config.includeStatusEffects,
            mustBeInInventory: config.mustBeInInventory,
            invertDamageTypeFilter: config.invertDamageTypeFilter,
            requireAllEnabledDamageTypes: config.requireAllEnabledDamageTypes,
            standardInfusion: config.enabledInfusions.Standard,
            magicInfusion: config.enabledInfusions.Magic,
            physicalDamage: config.enabledDamageTypes.Physical,
            axeCategory: config.enabledCategories.Axe,
            bowCategory: config.enabledCategories.Bow,
            smallShieldCategory: config.enabledCategories["Small Shield"],
            greatshieldCategory: config.enabledCategories.Greatshield,
            handsCategory: config.enabledCategories.Hands,
        })}`}</p>
    );
}

function SetStrengthButton() {
    const setVirtualAttributes = useVirtualAttributesDispatch();

    return (
        <button
            onClick={() =>
                setVirtualAttributes(new Map([["Strength", 20] as const]))
            }
        >
            set-strength
        </button>
    );
}

function renderWeaponSorting() {
    return renderWithProviders(
        <>
            <SetStrengthButton />
            <WeaponSorting />
            <WeaponSortingProbe />
        </>,
    );
}

function probeValue(key: string): unknown {
    return JSON.parse(
        screen.getByText(/^probe:/).textContent!.replace("probe:", ""),
    )[key];
}

describe("WeaponSorting", () => {
    it("renders the panel title and section headings", () => {
        renderWeaponSorting();

        expect(
            screen.getByRole("heading", { name: "Weapon Sorting" }),
        ).toBeTruthy();
        expect(screen.getByText("Parameters")).toBeTruthy();
        expect(screen.getByText("Infusions")).toBeTruthy();
        expect(screen.getByText("Damage Types")).toBeTruthy();
        expect(screen.getByText("Categories")).toBeTruthy();
        expect(screen.getByText("Weapons")).toBeTruthy();
        expect(screen.getByText("Bows")).toBeTruthy();
        expect(screen.getByText("Shields")).toBeTruthy();
        expect(screen.getByText("Catalysts")).toBeTruthy();
    });

    it("renders the weapon attack table", () => {
        renderWeaponSorting();

        act(() => {
            fireEvent.click(screen.getByText("set-strength"));
        });

        expect(screen.getByRole("table")).toBeTruthy();

        const dataRows = screen
            .getAllByRole("row")
            .slice(1)
            .filter((row) => row.querySelector("td"));

        expect(dataRows.length).toBeGreaterThan(0);

        const firstCell = dataRows[0].querySelector("td")!.textContent!;

        expect(firstCell.length).toBeGreaterThan(0);
    });

    it("toggles the requirements filter", () => {
        renderWeaponSorting();

        const requirementsButton = screen.getByText(
            /weapons with unmet requirements/,
        );

        expect(requirementsButton.textContent).toContain("ALLOW");

        fireEvent.click(requirementsButton);

        expect(probeValue("mustMeetRequirements")).toBe(true);
        expect(
            screen.getByText(/weapons with unmet requirements/).textContent,
        ).toContain("FILTER");
    });

    it("toggles the total damage comparison", () => {
        renderWeaponSorting();

        const compareButton = screen.getByText(/Compare/);

        expect(compareButton.textContent).toContain("GREATEST DAMAGE TYPE");

        fireEvent.click(compareButton);

        expect(probeValue("compareTotalDamage")).toBe(true);
        expect(screen.getByText(/Compare/).textContent).toContain(
            "TOTAL OF DAMAGE TYPES",
        );
    });

    it("toggles status effect inclusion", () => {
        renderWeaponSorting();

        const statusButton = screen.getByText(/status effects for sorting/);

        expect(statusButton.textContent).toContain("INCLUDE");

        fireEvent.click(statusButton);

        expect(probeValue("includeStatusEffects")).toBe(false);
        expect(
            screen.getByText(/status effects for sorting/).textContent,
        ).toContain("IGNORE");
    });

    it("toggles the inventory filter", () => {
        renderWeaponSorting();

        fireEvent.click(screen.getByText(/weapons not in inventory/));

        expect(probeValue("mustBeInInventory")).toBe(true);
    });

    it("changes the reinforcement level", () => {
        renderWeaponSorting();

        fireEvent.change(screen.getByDisplayValue("+0/+0"), {
            target: { value: "5" },
        });

        expect(probeValue("reinforcementLevel")).toBe(5);
    });

    it("enables and disables every infusion with the ALL and NONE buttons", () => {
        renderWeaponSorting();

        fireEvent.click(screen.getAllByRole("button", { name: "NONE" })[0]);

        expect(probeValue("magicInfusion")).toBe(false);
        expect(probeValue("standardInfusion")).toBe(false);

        fireEvent.click(screen.getAllByRole("button", { name: "ALL" })[0]);

        expect(probeValue("magicInfusion")).toBe(true);
        expect(probeValue("standardInfusion")).toBe(true);
    });

    it("toggles an individual infusion checkbox", () => {
        const { container } = renderWeaponSorting();

        fireEvent.click(
            container.querySelector("input#Magic") as HTMLInputElement,
        );

        expect(probeValue("magicInfusion")).toBe(false);
        expect(probeValue("standardInfusion")).toBe(true);
    });

    it("enables and disables every damage type with the ALL and NONE buttons", () => {
        renderWeaponSorting();

        fireEvent.click(screen.getAllByRole("button", { name: "NONE" })[1]);

        expect(probeValue("physicalDamage")).toBe(false);

        fireEvent.click(screen.getAllByRole("button", { name: "ALL" })[1]);

        expect(probeValue("physicalDamage")).toBe(true);
    });

    it("toggles the damage type filter negation and logic", () => {
        renderWeaponSorting();

        const invertButton = screen.getByText(/results that contain/);

        expect(invertButton.textContent).toContain("ONLY INCLUDE");

        fireEvent.click(invertButton);

        expect(probeValue("invertDamageTypeFilter")).toBe(true);
        expect(
            screen.getByText(/results that contain/).textContent,
        ).toContain("EXCLUDE");

        const logicButton = screen.getByText(/the following/);

        expect(logicButton.textContent).toContain("ANY OF");

        fireEvent.click(logicButton);

        expect(probeValue("requireAllEnabledDamageTypes")).toBe(true);
        expect(screen.getByText(/the following/).textContent).toContain(
            "ONLY",
        );
    });

    it("toggles an individual damage type checkbox", () => {
        const { container } = renderWeaponSorting();

        fireEvent.click(
            container.querySelector("input#Physical") as HTMLInputElement,
        );

        expect(probeValue("physicalDamage")).toBe(false);
    });

    it("enables and disables every category with the ALL and NONE buttons", () => {
        renderWeaponSorting();

        fireEvent.click(screen.getAllByRole("button", { name: "NONE" })[2]);

        expect(probeValue("axeCategory")).toBe(false);

        fireEvent.click(screen.getAllByRole("button", { name: "ALL" })[2]);

        expect(probeValue("axeCategory")).toBe(true);
    });

    it("toggles an individual category checkbox", () => {
        renderWeaponSorting();

        fireEvent.click(screen.getByText("Axe").nextSibling as Element);

        expect(probeValue("axeCategory")).toBe(false);
    });

    it("toggles the bow checkboxes", () => {
        renderWeaponSorting();

        fireEvent.click(screen.getByText("Bow").nextSibling as Element);

        expect(probeValue("bowCategory")).toBe(true);
    });
});
describe("WeaponSorting categories", () => {
    it("enables and disables every category group with the ALL and NONE buttons", () => {
        renderWeaponSorting();

        screen
            .getAllByRole("button", { name: "ALL" })
            .forEach((button) => fireEvent.click(button));

        expect(probeValue("axeCategory")).toBe(true);
        expect(probeValue("bowCategory")).toBe(true);

        screen
            .getAllByRole("button", { name: "NONE" })
            .forEach((button) => fireEvent.click(button));

        expect(probeValue("axeCategory")).toBe(false);
        expect(probeValue("bowCategory")).toBe(false);
    });

    it("toggles shield and catalyst category checkboxes", () => {
        const { container } = renderWeaponSorting();

        fireEvent.click(
            screen.getByText("Small Shield").nextSibling as Element,
        );

        expect(probeValue("smallShieldCategory")).toBe(true);

        fireEvent.click(
            screen.getByText("Pyromancy Flame").nextSibling as Element,
        );

        expect(probeValue("handsCategory")).toBe(true);

        fireEvent.click(
            screen.getByText("Greatshield").nextSibling as Element,
        );

        expect(probeValue("greatshieldCategory")).toBe(true);

        expect(
            container.querySelectorAll("input[type=checkbox]").length,
        ).toBeGreaterThan(0);
    });
});
